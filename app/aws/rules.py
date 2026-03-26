import json
from app.aws.client import get_connect_client, get_instance_id


def list_rules(event_source_name: str | None = None, publish_status: str | None = None) -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    rules = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    if event_source_name:
        params["EventSourceName"] = event_source_name
    if publish_status:
        params["PublishStatus"] = publish_status
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_rules(**params)
        rules.extend(resp.get("RuleSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return rules


def describe_rule(rule_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_rule(InstanceId=instance_id, RuleId=rule_id)
    return resp["Rule"]


def update_rule(
    rule_id: str,
    name: str,
    function: str,
    actions: list[dict],
    publish_status: str = "DRAFT",
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_rule(
        InstanceId=instance_id,
        RuleId=rule_id,
        Name=name,
        Function=function,
        Actions=actions,
        PublishStatus=publish_status,
    )
    return {"status": "success", "rule_id": rule_id}


def delete_rule(rule_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.delete_rule(InstanceId=instance_id, RuleId=rule_id)
    return {"status": "success", "rule_id": rule_id}
