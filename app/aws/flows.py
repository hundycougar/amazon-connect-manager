import json
from botocore.exceptions import ClientError
from app.aws.client import get_connect_client, get_instance_id


def list_contact_flows(flow_type: str | None = None) -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    flows = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    if flow_type:
        params["ContactFlowTypes"] = [flow_type]

    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_contact_flows(**params)
        flows.extend(resp.get("ContactFlowSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return flows


def describe_contact_flow(flow_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_contact_flow(
        InstanceId=instance_id, ContactFlowId=flow_id
    )
    flow = resp["ContactFlow"]
    if isinstance(flow.get("Content"), str):
        try:
            flow["ContentParsed"] = json.loads(flow["Content"])
        except json.JSONDecodeError:
            flow["ContentParsed"] = None
    return flow


def update_contact_flow_content(flow_id: str, content: dict | str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    if isinstance(content, dict):
        content = json.dumps(content)
    client.update_contact_flow_content(
        InstanceId=instance_id, ContactFlowId=flow_id, Content=content
    )
    return {"status": "success", "flow_id": flow_id}


def update_contact_flow_name(flow_id: str, name: str, description: str | None = None) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "ContactFlowId": flow_id, "Name": name}
    if description is not None:
        params["Description"] = description
    client.update_contact_flow_name(**params)
    return {"status": "success", "flow_id": flow_id}


def list_contact_flow_modules() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    modules = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_contact_flow_modules(**params)
        modules.extend(resp.get("ContactFlowModulesSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return modules


def describe_contact_flow_module(module_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_contact_flow_module(
        InstanceId=instance_id, ContactFlowModuleId=module_id
    )
    module = resp["ContactFlowModule"]
    if isinstance(module.get("Content"), str):
        try:
            module["ContentParsed"] = json.loads(module["Content"])
        except json.JSONDecodeError:
            module["ContentParsed"] = None
    return module


def update_contact_flow_module_content(module_id: str, content: dict | str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    if isinstance(content, dict):
        content = json.dumps(content)
    client.update_contact_flow_module_content(
        InstanceId=instance_id, ContactFlowModuleId=module_id, Content=content
    )
    return {"status": "success", "module_id": module_id}
