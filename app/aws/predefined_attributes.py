from app.aws.client import get_connect_client, get_instance_id


def list_predefined_attributes() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    attrs = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_predefined_attributes(**params)
        attrs.extend(resp.get("PredefinedAttributeSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return attrs


def describe_predefined_attribute(name: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_predefined_attribute(InstanceId=instance_id, Name=name)
    return resp


def update_predefined_attribute(name: str, values: dict) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_predefined_attribute(
        InstanceId=instance_id, Name=name, Values=values
    )
    return {"status": "success", "name": name}


def delete_predefined_attribute(name: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.delete_predefined_attribute(InstanceId=instance_id, Name=name)
    return {"status": "success", "name": name}
