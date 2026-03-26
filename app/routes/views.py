from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import views as view_service

router = APIRouter(prefix="/api/views", tags=["Views"])


class ViewContentUpdate(BaseModel):
    content: dict
    status: str = "PUBLISHED"


class ViewMetadataUpdate(BaseModel):
    name: str | None = None
    description: str | None = None


@router.get("")
def list_views():
    return view_service.list_views()


@router.get("/{view_id}")
def get_view(view_id: str):
    return view_service.describe_view(view_id)


@router.put("/{view_id}/content")
def update_view_content(view_id: str, body: ViewContentUpdate):
    return view_service.update_view_content(view_id, body.content, body.status)


@router.put("/{view_id}/metadata")
def update_view_metadata(view_id: str, body: ViewMetadataUpdate):
    return view_service.update_view_metadata(view_id, body.name, body.description)
