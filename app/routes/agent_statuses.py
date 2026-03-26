from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import agent_statuses as as_service

router = APIRouter(prefix="/api/agent-statuses", tags=["Agent Statuses"])


class AgentStatusUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    state: str | None = None
    display_order: int | None = None


class AgentStatusCreate(BaseModel):
    name: str
    state: str
    description: str | None = None
    display_order: int | None = None


@router.get("")
def list_agent_statuses():
    return as_service.list_agent_statuses()


@router.get("/{status_id}")
def get_agent_status(status_id: str):
    return as_service.describe_agent_status(status_id)


@router.put("/{status_id}")
def update_agent_status(status_id: str, body: AgentStatusUpdate):
    return as_service.update_agent_status(
        status_id, name=body.name, description=body.description,
        state=body.state, display_order=body.display_order,
    )


@router.post("")
def create_agent_status(body: AgentStatusCreate):
    return as_service.create_agent_status(
        body.name, body.state, body.description, body.display_order
    )
