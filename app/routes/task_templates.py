from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import task_templates as tt_service

router = APIRouter(prefix="/api/task-templates", tags=["Task Templates"])


class TaskTemplateUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    fields: list[dict] | None = None
    status: str | None = None
    defaults: dict | None = None


@router.get("")
def list_task_templates():
    return tt_service.list_task_templates()


@router.get("/{template_id}")
def get_task_template(template_id: str):
    return tt_service.get_task_template(template_id)


@router.put("/{template_id}")
def update_task_template(template_id: str, body: TaskTemplateUpdate):
    return tt_service.update_task_template(
        template_id, name=body.name, description=body.description,
        fields=body.fields, status=body.status, defaults=body.defaults,
    )


@router.delete("/{template_id}")
def delete_task_template(template_id: str):
    return tt_service.delete_task_template(template_id)
