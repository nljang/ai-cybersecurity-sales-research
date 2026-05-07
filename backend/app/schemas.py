from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class GenerateRequest(BaseModel):
    prospect: str = Field(..., min_length=1, max_length=500)

    @field_validator("prospect")
    @classmethod
    def normalize_prospect(cls, value: str) -> str:
        normalized = " ".join(value.strip().split())
        if not normalized:
            raise ValueError("Enter a company name or LinkedIn URL.")
        return normalized


class Source(BaseModel):
    title: str = ""
    url: str = ""


class ResearchSummary(BaseModel):
    company_name: str = ""
    industry: str = ""
    company_size: str = ""
    recent_news: list[str] = Field(default_factory=list)
    funding_rounds: list[str] = Field(default_factory=list)
    tech_stack: list[str] = Field(default_factory=list)
    security_incidents: list[str] = Field(default_factory=list)
    sources: list[Source] = Field(default_factory=list)


class GeneratedOutputs(BaseModel):
    cold_email: str = ""
    discovery_questions: list[str] = Field(default_factory=list)
    objections: list[str] = Field(default_factory=list)


class PromptBundle(BaseModel):
    research_prompt: str
    generation_prompt: str


class CompletePayload(BaseModel):
    research: ResearchSummary
    outputs: GeneratedOutputs
    prompts: PromptBundle


class StreamEvent(BaseModel):
    type: Literal["status", "research", "complete", "error"]
    stage: str | None = None
    message: str | None = None
    data: dict[str, Any] | None = None
