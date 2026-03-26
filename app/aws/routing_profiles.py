from app.aws.client import get_connect_client, get_instance_id


def list_routing_profiles() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    profiles = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_routing_profiles(**params)
        profiles.extend(resp.get("RoutingProfileSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return profiles


def describe_routing_profile(routing_profile_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_routing_profile(
        InstanceId=instance_id, RoutingProfileId=routing_profile_id
    )
    return resp["RoutingProfile"]


def list_routing_profile_queues(routing_profile_id: str) -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    queues = []
    params = {
        "InstanceId": instance_id,
        "RoutingProfileId": routing_profile_id,
        "MaxResults": 100,
    }
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_routing_profile_queues(**params)
        queues.extend(resp.get("RoutingProfileQueueConfigSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return queues


def update_routing_profile_name(
    routing_profile_id: str, name: str, description: str | None = None
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {
        "InstanceId": instance_id,
        "RoutingProfileId": routing_profile_id,
        "Name": name,
    }
    if description is not None:
        params["Description"] = description
    client.update_routing_profile_name(**params)
    return {"status": "success", "routing_profile_id": routing_profile_id}


def update_routing_profile_default_outbound_queue(
    routing_profile_id: str, default_outbound_queue_id: str
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_routing_profile_default_outbound_queue(
        InstanceId=instance_id,
        RoutingProfileId=routing_profile_id,
        DefaultOutboundQueueId=default_outbound_queue_id,
    )
    return {"status": "success", "routing_profile_id": routing_profile_id}


def update_routing_profile_concurrency(
    routing_profile_id: str, media_concurrencies: list[dict]
) -> dict:
    """
    media_concurrencies: list of {"Channel": "VOICE"|"CHAT"|"TASK", "Concurrency": int}
    """
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_routing_profile_concurrency(
        InstanceId=instance_id,
        RoutingProfileId=routing_profile_id,
        MediaConcurrencies=media_concurrencies,
    )
    return {"status": "success", "routing_profile_id": routing_profile_id}


def associate_routing_profile_queues(
    routing_profile_id: str, queue_configs: list[dict]
) -> dict:
    """
    queue_configs: list of {
        "QueueReference": {"QueueId": str, "Channel": "VOICE"|"CHAT"|"TASK"},
        "Priority": int, "Delay": int
    }
    """
    client = get_connect_client()
    instance_id = get_instance_id()
    client.associate_routing_profile_queues(
        InstanceId=instance_id,
        RoutingProfileId=routing_profile_id,
        QueueConfigs=queue_configs,
    )
    return {"status": "success", "routing_profile_id": routing_profile_id}


def disassociate_routing_profile_queues(
    routing_profile_id: str, queue_references: list[dict]
) -> dict:
    """
    queue_references: list of {"QueueId": str, "Channel": "VOICE"|"CHAT"|"TASK"}
    """
    client = get_connect_client()
    instance_id = get_instance_id()
    client.disassociate_routing_profile_queues(
        InstanceId=instance_id,
        RoutingProfileId=routing_profile_id,
        QueueReferences=queue_references,
    )
    return {"status": "success", "routing_profile_id": routing_profile_id}
