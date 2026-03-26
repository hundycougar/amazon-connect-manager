from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import hours_of_operation as hours_service

router = APIRouter(prefix="/api/hours", tags=["Hours of Operation"])


class HoursUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    timezone: str | None = None
    config: list[dict] | None = None


@router.get("")
def list_hours():
    return hours_service.list_hours_of_operation()


@router.get("/{hours_id}")
def get_hours(hours_id: str):
    return hours_service.describe_hours_of_operation(hours_id)


@router.put("/{hours_id}")
def update_hours(hours_id: str, body: HoursUpdate):
    return hours_service.update_hours_of_operation(
        hours_id,
        name=body.name,
        description=body.description,
        timezone=body.timezone,
        config=body.config,
    )
