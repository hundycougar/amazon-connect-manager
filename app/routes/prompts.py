from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import prompts as prompt_service

router = APIRouter(prefix="/api/prompts", tags=["Prompts"])


class PromptUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    s3_uri: str | None = None


@router.get("")
def list_prompts():
    return prompt_service.list_prompts()


@router.get("/{prompt_id}")
def get_prompt(prompt_id: str):
    return prompt_service.describe_prompt(prompt_id)


@router.put("/{prompt_id}")
def update_prompt(prompt_id: str, body: PromptUpdate):
    return prompt_service.update_prompt(
        prompt_id, name=body.name, description=body.description, s3_uri=body.s3_uri
    )
