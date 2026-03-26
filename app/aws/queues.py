from app.aws.client import get_connect_client, get_instance_id


def list_queues(queue_types: list[str] | None = None) -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    queues = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    if queue_types:
        params["QueueTypes"] = queue_types

    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_queues(**params)
        queues.extend(resp.get("QueueSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return queues


def describe_queue(queue_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_queue(InstanceId=instance_id, QueueId=queue_id)
    return resp["Queue"]


def update_queue_name(queue_id: str, name: str, description: str | None = None) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "QueueId": queue_id, "Name": name}
    if description is not None:
        params["Description"] = description
    client.update_queue_name(**params)
    return {"status": "success", "queue_id": queue_id}


def update_queue_hours_of_operation(queue_id: str, hours_of_operation_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_queue_hours_of_operation(
        InstanceId=instance_id,
        QueueId=queue_id,
        HoursOfOperationId=hours_of_operation_id,
    )
    return {"status": "success", "queue_id": queue_id}


def update_queue_max_contacts(queue_id: str, max_contacts: int) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_queue_max_contacts(
        InstanceId=instance_id, QueueId=queue_id, MaxContacts=max_contacts
    )
    return {"status": "success", "queue_id": queue_id}


def update_queue_outbound_caller_config(
    queue_id: str,
    caller_id_name: str | None = None,
    caller_id_number_id: str | None = None,
    outbound_flow_id: str | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    config = {}
    if caller_id_name is not None:
        config["OutboundCallerIdName"] = caller_id_name
    if caller_id_number_id is not None:
        config["OutboundCallerIdNumberId"] = caller_id_number_id
    if outbound_flow_id is not None:
        config["OutboundFlowId"] = outbound_flow_id
    client.update_queue_outbound_caller_config(
        InstanceId=instance_id,
        QueueId=queue_id,
        OutboundCallerConfig=config,
    )
    return {"status": "success", "queue_id": queue_id}


def update_queue_status(queue_id: str, status: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_queue_status(
        InstanceId=instance_id, QueueId=queue_id, Status=status
    )
    return {"status": "success", "queue_id": queue_id}
