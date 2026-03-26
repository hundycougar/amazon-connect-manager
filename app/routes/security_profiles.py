from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import security_profiles as sp_service

router = APIRouter(prefix="/api/security-profiles", tags=["Security Profiles"])


class SecurityProfileUpdate(BaseModel):
    security_profile_name: str | None = None
    description: str | None = None
    permissions: list[str] | None = None


@router.get("")
def list_security_profiles():
    return sp_service.list_security_profiles()


@router.get("/{profile_id}")
def get_security_profile(profile_id: str):
    return sp_service.describe_security_profile(profile_id)


@router.get("/{profile_id}/permissions")
def get_permissions(profile_id: str):
    return sp_service.list_security_profile_permissions(profile_id)


@router.put("/{profile_id}")
def update_security_profile(profile_id: str, body: SecurityProfileUpdate):
    return sp_service.update_security_profile(
        profile_id,
        security_profile_name=body.security_profile_name,
        description=body.description,
        permissions=body.permissions,
    )
