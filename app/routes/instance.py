from fastapi import APIRouter
from pydantic import BaseModel
from app.aws.client import get_connect_client, get_instance_id
from app.config import settings

router = APIRouter(prefix="/api/instance", tags=["Instance"])


class InstanceConfig(BaseModel):
    instance_id: str
    region: str | None = None


@router.get("")
def get_instance_info():
    instance_id = get_instance_id()
    if not instance_id:
        return {"configured": False, "instance_id": None}
    client = get_connect_client()
    resp = client.describe_instance(InstanceId=instance_id)
    instance = resp["Instance"]
    return {
        "configured": True,
        "instance_id": instance_id,
        "instance_alias": instance.get("InstanceAlias"),
        "arn": instance.get("Arn"),
        "status": instance.get("InstanceStatus"),
        "region": settings.AWS_REGION,
    }


@router.get("/list")
def list_instances():
    client = get_connect_client()
    instances = []
    params = {"MaxResults": 10}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_instances(**params)
        instances.extend(resp.get("InstanceSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return instances


@router.put("")
def update_instance_config(body: InstanceConfig):
    settings.CONNECT_INSTANCE_ID = body.instance_id
    if body.region:
        settings.AWS_REGION = body.region
    get_connect_client.cache_clear()
    settings.save()
    return {"status": "success", "instance_id": body.instance_id}
