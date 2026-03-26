import boto3
from functools import lru_cache
from app.config import settings


@lru_cache()
def get_connect_client():
    session_kwargs = {"region_name": settings.AWS_REGION}
    profile = settings.AWS_PROFILE
    if profile and profile != "default":
        session_kwargs["profile_name"] = profile
    session = boto3.Session(**session_kwargs)
    return session.client("connect")


def get_instance_id() -> str:
    return settings.CONNECT_INSTANCE_ID
