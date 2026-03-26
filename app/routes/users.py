from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import users as user_service

router = APIRouter(prefix="/api/users", tags=["Users"])


class UserIdentityUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None


class UserPhoneConfigUpdate(BaseModel):
    phone_type: str
    auto_accept: bool | None = None
    after_contact_work_time_limit: int | None = None
    desk_phone_number: str | None = None


class UserRoutingProfileUpdate(BaseModel):
    routing_profile_id: str


class UserSecurityProfilesUpdate(BaseModel):
    security_profile_ids: list[str]


@router.get("")
def list_users():
    return user_service.list_users()


@router.get("/security-profiles")
def list_security_profiles():
    return user_service.list_security_profiles()


@router.get("/{user_id}")
def get_user(user_id: str):
    return user_service.describe_user(user_id)


@router.put("/{user_id}/identity")
def update_user_identity(user_id: str, body: UserIdentityUpdate):
    return user_service.update_user_identity_info(
        user_id, body.first_name, body.last_name, body.email
    )


@router.put("/{user_id}/phone-config")
def update_user_phone_config(user_id: str, body: UserPhoneConfigUpdate):
    return user_service.update_user_phone_config(
        user_id,
        body.phone_type,
        body.auto_accept,
        body.after_contact_work_time_limit,
        body.desk_phone_number,
    )


@router.put("/{user_id}/routing-profile")
def update_user_routing_profile(user_id: str, body: UserRoutingProfileUpdate):
    return user_service.update_user_routing_profile(user_id, body.routing_profile_id)


@router.put("/{user_id}/security-profiles")
def update_user_security_profiles(user_id: str, body: UserSecurityProfilesUpdate):
    return user_service.update_user_security_profiles(
        user_id, body.security_profile_ids
    )
