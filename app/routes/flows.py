from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import flows as flow_service

router = APIRouter(prefix="/api/flows", tags=["Contact Flows"])


class FlowContentUpdate(BaseModel):
    content: dict | str


class FlowNameUpdate(BaseModel):
    name: str
    description: str | None = None


class ModuleContentUpdate(BaseModel):
    content: dict | str


@router.get("")
def list_flows(flow_type: str | None = None):
    return flow_service.list_contact_flows(flow_type)


@router.get("/{flow_id}")
def get_flow(flow_id: str):
    return flow_service.describe_contact_flow(flow_id)


@router.put("/{flow_id}/content")
def update_flow_content(flow_id: str, body: FlowContentUpdate):
    return flow_service.update_contact_flow_content(flow_id, body.content)


@router.put("/{flow_id}/name")
def update_flow_name(flow_id: str, body: FlowNameUpdate):
    return flow_service.update_contact_flow_name(flow_id, body.name, body.description)


@router.get("/modules/list")
def list_modules():
    return flow_service.list_contact_flow_modules()


@router.get("/modules/{module_id}")
def get_module(module_id: str):
    return flow_service.describe_contact_flow_module(module_id)


@router.put("/modules/{module_id}/content")
def update_module_content(module_id: str, body: ModuleContentUpdate):
    return flow_service.update_contact_flow_module_content(module_id, body.content)
