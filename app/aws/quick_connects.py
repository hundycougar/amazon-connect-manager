from app.aws.client import get_connect_client, get_instance_id


def list_quick_connects() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    qcs = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_quick_connects(**params)
        qcs.extend(resp.get("QuickConnectSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return qcs


def describe_quick_connect(quick_connect_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_quick_connect(
        InstanceId=instance_id, QuickConnectId=quick_connect_id
    )
    return resp["QuickConnect"]


def update_quick_connect_name(
    quick_connect_id: str, name: str, description: str | None = None
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {
        "InstanceId": instance_id,
        "QuickConnectId": quick_connect_id,
        "Name": name,
    }
    if description is not None:
        params["Description"] = description
    client.update_quick_connect_name(**params)
    return {"status": "success", "quick_connect_id": quick_connect_id}


def update_quick_connect_config(quick_connect_id: str, config: dict) -> dict:
    """
    config: {
        "QuickConnectType": "USER"|"QUEUE"|"PHONE_NUMBER",
        "UserConfig": {"UserId": str, "ContactFlowId": str},       # for USER type
        "QueueConfig": {"QueueId": str, "ContactFlowId": str},     # for QUEUE type
        "PhoneConfig": {"PhoneNumber": str}                         # for PHONE_NUMBER type
    }
    """
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_quick_connect_config(
        InstanceId=instance_id,
        QuickConnectId=quick_connect_id,
        QuickConnectConfig=config,
    )
    return {"status": "success", "quick_connect_id": quick_connect_id}
