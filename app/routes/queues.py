from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import queues as queue_service

router = APIRouter(prefix="/api/queues", tags=["Queues"])


class QueueNameUpdate(BaseModel):
    name: str
    description: str | None = None


class QueueHoursUpdate(BaseModel):
    hours_of_operation_id: str


class QueueMaxContactsUpdate(BaseModel):
    max_contacts: int


class QueueOutboundCallerUpdate(BaseModel):
    caller_id_name: str | None = None
    caller_id_number_id: str | None = None
    outbound_flow_id: str | None = None


class QueueStatusUpdate(BaseModel):
    status: str


@router.get("")
def list_queues(queue_type: str | None = None):
    types = [queue_type] if queue_type else None
    return queue_service.list_queues(types)


@router.get("/{queue_id}")
def get_queue(queue_id: str):
    return queue_service.describe_queue(queue_id)


@router.put("/{queue_id}/name")
def update_queue_name(queue_id: str, body: QueueNameUpdate):
    return queue_service.update_queue_name(queue_id, body.name, body.description)


@router.put("/{queue_id}/hours")
def update_queue_hours(queue_id: str, body: QueueHoursUpdate):
    return queue_service.update_queue_hours_of_operation(
        queue_id, body.hours_of_operation_id
    )


@router.put("/{queue_id}/max-contacts")
def update_queue_max_contacts(queue_id: str, body: QueueMaxContactsUpdate):
    return queue_service.update_queue_max_contacts(queue_id, body.max_contacts)


@router.put("/{queue_id}/outbound-caller")
def update_queue_outbound_caller(queue_id: str, body: QueueOutboundCallerUpdate):
    return queue_service.update_queue_outbound_caller_config(
        queue_id,
        body.caller_id_name,
        body.caller_id_number_id,
        body.outbound_flow_id,
    )


@router.put("/{queue_id}/status")
def update_queue_status(queue_id: str, body: QueueStatusUpdate):
    return queue_service.update_queue_status(queue_id, body.status)
