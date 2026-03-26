from app.aws.client import get_connect_client, get_instance_id


def list_users() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    users = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_users(**params)
        users.extend(resp.get("UserSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return users


def describe_user(user_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_user(InstanceId=instance_id, UserId=user_id)
    return resp["User"]


def update_user_identity_info(
    user_id: str,
    first_name: str | None = None,
    last_name: str | None = None,
    email: str | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    current = describe_user(user_id)
    identity = current.get("IdentityInfo", {})
    if first_name is not None:
        identity["FirstName"] = first_name
    if last_name is not None:
        identity["LastName"] = last_name
    if email is not None:
        identity["Email"] = email
    client.update_user_identity_info(
        InstanceId=instance_id, UserId=user_id, IdentityInfo=identity
    )
    return {"status": "success", "user_id": user_id}


def update_user_phone_config(
    user_id: str,
    phone_type: str,
    auto_accept: bool | None = None,
    after_contact_work_time_limit: int | None = None,
    desk_phone_number: str | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    config = {"PhoneType": phone_type}
    if auto_accept is not None:
        config["AutoAccept"] = auto_accept
    if after_contact_work_time_limit is not None:
        config["AfterContactWorkTimeLimit"] = after_contact_work_time_limit
    if desk_phone_number is not None:
        config["DeskPhoneNumber"] = desk_phone_number
    client.update_user_phone_config(
        InstanceId=instance_id, UserId=user_id, PhoneConfig=config
    )
    return {"status": "success", "user_id": user_id}


def update_user_routing_profile(user_id: str, routing_profile_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_user_routing_profile(
        InstanceId=instance_id,
        UserId=user_id,
        RoutingProfileId=routing_profile_id,
    )
    return {"status": "success", "user_id": user_id}


def update_user_security_profiles(user_id: str, security_profile_ids: list[str]) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.update_user_security_profiles(
        InstanceId=instance_id,
        UserId=user_id,
        SecurityProfileIds=security_profile_ids,
    )
    return {"status": "success", "user_id": user_id}


def list_security_profiles() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    profiles = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_security_profiles(**params)
        profiles.extend(resp.get("SecurityProfileSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return profiles
