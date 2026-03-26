from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import evaluation_forms as ef_service

router = APIRouter(prefix="/api/evaluation-forms", tags=["Evaluation Forms"])


class EvalFormUpdate(BaseModel):
    evaluation_form_version: int
    title: str
    items: list[dict]
    description: str | None = None
    scoring_strategy: dict | None = None


@router.get("")
def list_evaluation_forms():
    return ef_service.list_evaluation_forms()


@router.get("/{form_id}")
def get_evaluation_form(form_id: str, version: int | None = None):
    return ef_service.describe_evaluation_form(form_id, version)


@router.put("/{form_id}")
def update_evaluation_form(form_id: str, body: EvalFormUpdate):
    return ef_service.update_evaluation_form(
        form_id, body.evaluation_form_version, body.title, body.items,
        body.description, body.scoring_strategy,
    )
