from app.aws.client import get_connect_client, get_instance_id


def list_views() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    views = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_views(**params)
        views.extend(resp.get("ViewsSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return views


def describe_view(view_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_view(InstanceId=instance_id, ViewId=view_id)
    return resp["View"]


def update_view_content(view_id: str, content: dict, status: str = "PUBLISHED") -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_view_content(
        InstanceId=instance_id, ViewId=view_id, Status=status, Content=content
    )
    return {"status": "success", "view_id": view_id}


def update_view_metadata(view_id: str, name: str | None = None, description: str | None = None) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "ViewId": view_id}
    if name:
        params["Name"] = name
    if description is not None:
        params["Description"] = description
    client.update_view_metadata(**params)
    return {"status": "success", "view_id": view_id}
