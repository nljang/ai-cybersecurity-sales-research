import json
import re
import time
from typing import Any

from anthropic import Anthropic, APIStatusError, RateLimitError

from .config import Settings
from .prompts import build_combined_prompt, build_generation_prompt, build_research_prompt
from .schemas import GeneratedOutputs, PromptBundle, ResearchSummary


class SalesResearchError(RuntimeError):
    pass


def _extract_text(message: Any) -> str:
    parts: list[str] = []
    for block in getattr(message, "content", []) or []:
        text = getattr(block, "text", None)
        if text:
            parts.append(text)
    return "\n".join(parts).strip()


def _parse_json_response(text: str) -> dict[str, Any]:
    if not text:
        raise SalesResearchError("Claude returned an empty response.")

    cleaned = text.strip()
    fenced = re.search(r"```(?:json)?\s*(.*?)```", cleaned, re.DOTALL | re.IGNORECASE)
    if fenced:
        cleaned = fenced.group(1).strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        first = cleaned.find("{")
        last = cleaned.rfind("}")
        if first != -1 and last != -1 and last > first:
            try:
                return json.loads(cleaned[first : last + 1])
            except json.JSONDecodeError as exc:
                raise SalesResearchError("Claude returned JSON-like content that could not be parsed.") from exc
        raise SalesResearchError("Claude did not return valid JSON.") from None


def _limit_list(items: list[Any], max_items: int, max_chars: int) -> list[str]:
    limited: list[str] = []
    for item in items[:max_items]:
        text = str(item).strip()
        if text:
            limited.append(text[:max_chars])
    return limited


def _compact_research_for_generation(research: ResearchSummary) -> dict[str, Any]:
    data = research.model_dump()
    data["recent_news"] = _limit_list(data.get("recent_news", []), 4, 180)
    data["funding_rounds"] = _limit_list(data.get("funding_rounds", []), 3, 180)
    data["tech_stack"] = _limit_list(data.get("tech_stack", []), 4, 120)
    data["security_incidents"] = _limit_list(data.get("security_incidents", []), 3, 180)
    data["sources"] = data.get("sources", [])[:4]
    return data


class SalesResearchClaudeClient:
    def __init__(self, settings: Settings):
        if not settings.anthropic_api_key:
            raise SalesResearchError("ANTHROPIC_API_KEY is missing. Add it to .env and restart the backend.")
        self.settings = settings
        self.client = Anthropic(api_key=settings.anthropic_api_key)

    def _create_message(self, prompt: str, *, enable_web_search: bool, max_tokens: int) -> Any:
        kwargs: dict[str, Any] = {
            "model": self.settings.anthropic_model,
            "max_tokens": max_tokens,
            "messages": [{"role": "user", "content": prompt}],
        }
        if enable_web_search:
            kwargs["tools"] = [
                {
                    "type": "web_search_20250305",
                    "name": "web_search",
                    "max_uses": self.settings.web_search_max_uses,
                }
            ]
        for attempt in range(2):
            try:
                return self.client.messages.create(**kwargs)
            except RateLimitError as exc:
                if attempt == 1:
                    raise SalesResearchError(
                        "Anthropic rate limit reached. Wait 60-90 seconds and try again, or use a "
                        "smaller prospect. Your org limit is being exceeded by the web-search request."
                    ) from exc
                time.sleep(70)
            except APIStatusError as exc:
                raise SalesResearchError(f"Anthropic API error: {exc.message}") from exc
        raise SalesResearchError("Anthropic request failed.")

    def run_prospect_pipeline(self, prospect: str) -> tuple[ResearchSummary, GeneratedOutputs, PromptBundle]:
        prompt = build_combined_prompt(prospect)
        message = self._create_message(prompt, enable_web_search=True, max_tokens=3000)
        data = _parse_json_response(_extract_text(message))
        research = ResearchSummary.model_validate(data.get("research", {}))
        outputs = GeneratedOutputs.model_validate(data.get("outputs", {}))
        prompts = PromptBundle(
            research_prompt=prompt,
            generation_prompt=(
                "Generation was completed in the same Claude web-search call as research to stay "
                "within the Anthropic tokens-per-minute limit."
            ),
        )
        return research, outputs, prompts

    def research_prospect(self, prospect: str) -> tuple[ResearchSummary, str]:
        prompt = build_research_prompt(prospect)
        message = self._create_message(prompt, enable_web_search=True, max_tokens=2200)
        data = _parse_json_response(_extract_text(message))
        return ResearchSummary.model_validate(data), prompt

    def generate_outputs(
        self, prospect: str, research: ResearchSummary, research_prompt: str
    ) -> tuple[GeneratedOutputs, PromptBundle]:
        generation_prompt = build_generation_prompt(prospect, _compact_research_for_generation(research))
        message = self._create_message(generation_prompt, enable_web_search=False, max_tokens=2200)
        data = _parse_json_response(_extract_text(message))
        outputs = GeneratedOutputs.model_validate(data)
        prompts = PromptBundle(research_prompt=research_prompt, generation_prompt=generation_prompt)
        return outputs, prompts
