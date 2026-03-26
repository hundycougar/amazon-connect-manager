from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import routing_profiles as rp_service

router = APIRouter(prefix="/api/routing-profiles", tags=["Routing Profiles"])


class RoutingProfileNameUpdate(BaseModel):
    name: str
    description: str | None = None


class DefaultOutboundQueueUpdate(BaseModel):
    default_outbound_queue_id: str


class ConcurrencyUpdate(BaseModel):
    media_concurrencies: list[dict]


class QueueAssociation(BaseModel):
    queue_configs: list[dict]


class QueueDisassociation(BaseModel):
    queue_references: list[dict]


@router.get("")
def list_routing_profiles():
    return rp_service.list_routing_profiles()


@router.get("/{profile_id}")
def get_routing_profile(profile_id: str):
    return rp_service.describe_routing_profile(profile_id)


@router.get("/{profile_id}/queues")
def get_routing_profile_queues(profile_id: str):
    return rp_service.list_routing_profile_queues(profile_id)


@router.put("/{profile_id}/name")
def update_routing_profile_name(profile_id: str, body: RoutingProfileNameUpdate):
    return rp_service.update_routing_profile_name(
        profile_id, body.name, body.description
    )


@router.put("/{profile_id}/default-outbound-queue")
def update_default_outbound_queue(profile_id: str, body: DefaultOutboundQueueUpdate):
    return rp_service.update_routing_profile_default_outbound_queue(
        profile_id, body.default_outbound_queue_id
    )


@router.put("/{profile_id}/concurrency")
def update_concurrency(profile_id: str, body: ConcurrencyUpdate):
    return rp_service.update_routing_profile_concurrency(
        profile_id, body.media_concurrencies
    )


@router.post("/{profile_id}/queues/associate")
def associate_queues(profile_id: str, body: QueueAssociation):
    return rp_service.associate_routing_profile_queues(
        profile_id, body.queue_configs
    )


@router.post("/{profile_id}/queues/disassociate")
def disassociate_queues(profile_id: str, body: QueueDisassociation):
    return rp_service.disassociate_routing_profile_queues(
        profile_id, body.queue_references
    )
