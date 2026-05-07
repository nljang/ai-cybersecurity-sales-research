import asyncio
import json
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

from .anthropic_client import SalesResearchClaudeClient, SalesResearchError
from .config import get_settings
from .schemas import CompletePayload, GenerateRequest, StreamEvent


app = FastAPI(title="AI Sales Research API")

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _event(event: StreamEvent) -> str:
    return event.model_dump_json(exclude_none=True) + "\n"


@app.get("/health")
def health() -> JSONResponse:
    return JSONResponse({"status": "ok"})


@app.get("/")
def root() -> JSONResponse:
    return JSONResponse(
        {
            "app": "AI Sales Research API",
            "frontend": "http://localhost:5173",
            "health": "/health",
            "generate": "POST /generate",
        }
    )


@app.post("/generate")
async def generate(request: GenerateRequest) -> StreamingResponse:
    async def stream() -> AsyncIterator[str]:
        try:
            client = SalesResearchClaudeClient(get_settings())

            yield _event(
                StreamEvent(
                    type="status",
                    stage="researching",
                    message="Researching prospect...",
                )
            )
            research, outputs, prompts = await asyncio.to_thread(client.run_prospect_pipeline, request.prospect)

            yield _event(StreamEvent(type="research", data=research.model_dump()))
            yield _event(
                StreamEvent(
                    type="status",
                    stage="generating",
                    message="Generating content...",
                )
            )

            payload = CompletePayload(research=research, outputs=outputs, prompts=prompts)
            yield _event(StreamEvent(type="complete", data=json.loads(payload.model_dump_json())))
        except SalesResearchError as exc:
            yield _event(StreamEvent(type="error", message=str(exc)))
        except Exception as exc:
            yield _event(StreamEvent(type="error", message=f"Generation failed: {exc}"))

    return StreamingResponse(stream(), media_type="application/x-ndjson")
