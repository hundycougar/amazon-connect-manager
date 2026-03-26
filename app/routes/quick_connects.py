from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import quick_connects as qc_service

router = APIRouter(prefix="/api/quick-connects", tags=["Quick Connects"])


class QuickConnectNameUpdate(BaseModel):
    name: str
    description: str | None = None


class QuickConnectConfigUpdate(BaseModel):
    config: dict


@router.get("")
def list_quick_connects():
    return qc_service.list_quick_connects()


@router.get("/{qc_id}")
def get_quick_connect(qc_id: str):
    return qc_service.describe_quick_connect(qc_id)


@router.put("/{qc_id}/name")
def update_quick_connect_name(qc_id: str, body: QuickConnectNameUpdate):
    return qc_service.update_quick_connect_name(qc_id, body.name, body.description)


@router.put("/{qc_id}/config")
def update_quick_connect_config(qc_id: str, body: QuickConnectConfigUpdate):
    return qc_service.update_quick_connect_config(qc_id, body.config)
