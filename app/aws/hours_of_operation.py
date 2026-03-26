from app.aws.client import get_connect_client, get_instance_id


def list_hours_of_operation() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    hours = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_hours_of_operations(**params)
        hours.extend(resp.get("HoursOfOperationSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return hours


def describe_hours_of_operation(hours_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_hours_of_operation(
        InstanceId=instance_id, HoursOfOperationId=hours_id
    )
    return resp["HoursOfOperation"]


def update_hours_of_operation(
    hours_id: str,
    name: str | None = None,
    description: str | None = None,
    timezone: str | None = None,
    config: list[dict] | None = None,
) -> dict:
    """
    config: list of {
        "Day": "SUNDAY"|"MONDAY"|...,
        "StartTime": {"Hours": int, "Minutes": int},
        "EndTime": {"Hours": int, "Minutes": int}
    }
    """
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "HoursOfOperationId": hours_id}
    if name is not None:
        params["Name"] = name
    if description is not None:
        params["Description"] = description
    if timezone is not None:
        params["TimeZone"] = timezone
    if config is not None:
        params["Config"] = config
    client.update_hours_of_operation(**params)
    return {"status": "success", "hours_of_operation_id": hours_id}
