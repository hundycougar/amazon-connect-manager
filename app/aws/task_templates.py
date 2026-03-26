import json
from app.aws.client import get_connect_client, get_instance_id


def list_task_templates() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    templates = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_task_templates(**params)
        templates.extend(resp.get("TaskTemplates", []))
        token = resp.get("NextToken")
        if not token:
            break
    return templates


def get_task_template(task_template_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.get_task_template(
        InstanceId=instance_id, TaskTemplateId=task_template_id
    )
    resp.pop("ResponseMetadata", None)
    return resp


def update_task_template(
    task_template_id: str,
    name: str | None = None,
    description: str | None = None,
    fields: list[dict] | None = None,
    status: str | None = None,
    defaults: dict | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "TaskTemplateId": task_template_id}
    if name:
        params["Name"] = name
    if description is not None:
        params["Description"] = description
    if fields is not None:
        params["Fields"] = fields
    if status:
        params["Status"] = status
    if defaults:
        params["Defaults"] = defaults
    resp = client.update_task_template(**params)
    return {"status": "success", "task_template_id": resp.get("Id")}


def delete_task_template(task_template_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.delete_task_template(InstanceId=instance_id, TaskTemplateId=task_template_id)
    return {"status": "success", "task_template_id": task_template_id}
