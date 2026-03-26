from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import rules as rule_service

router = APIRouter(prefix="/api/rules", tags=["Rules"])


class RuleUpdate(BaseModel):
    name: str
    function: str
    actions: list[dict]
    publish_status: str = "DRAFT"


@router.get("")
def list_rules(event_source: str | None = None, publish_status: str | None = None):
    return rule_service.list_rules(event_source, publish_status)


@router.get("/{rule_id}")
def get_rule(rule_id: str):
    return rule_service.describe_rule(rule_id)


@router.put("/{rule_id}")
def update_rule(rule_id: str, body: RuleUpdate):
    return rule_service.update_rule(
        rule_id, body.name, body.function, body.actions, body.publish_status
    )


@router.delete("/{rule_id}")
def delete_rule(rule_id: str):
    return rule_service.delete_rule(rule_id)
