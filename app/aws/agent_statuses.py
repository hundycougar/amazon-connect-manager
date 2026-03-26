from app.aws.client import get_connect_client, get_instance_id


def list_agent_statuses() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    statuses = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_agent_statuses(**params)
        statuses.extend(resp.get("AgentStatusSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return statuses


def describe_agent_status(agent_status_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_agent_status(
        InstanceId=instance_id, AgentStatusId=agent_status_id
    )
    return resp["AgentStatus"]


def update_agent_status(
    agent_status_id: str,
    name: str | None = None,
    description: str | None = None,
    state: str | None = None,
    display_order: int | None = None,
    reset_order_number: bool = False,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "AgentStatusId": agent_status_id}
    if name:
        params["Name"] = name
    if description is not None:
        params["Description"] = description
    if state:
        params["State"] = state
    if display_order is not None:
        params["DisplayOrder"] = display_order
    if reset_order_number:
        params["ResetOrderNumber"] = True
    client.update_agent_status(**params)
    return {"status": "success", "agent_status_id": agent_status_id}


def create_agent_status(name: str, state: str, description: str | None = None, display_order: int | None = None) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "Name": name, "State": state}
    if description:
        params["Description"] = description
    if display_order is not None:
        params["DisplayOrder"] = display_order
    resp = client.create_agent_status(**params)
    return {"status": "success", "agent_status_id": resp.get("AgentStatusId"), "arn": resp.get("AgentStatusARN")}
