from app.aws.client import get_connect_client, get_instance_id


def list_security_profiles() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    profiles = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_security_profiles(**params)
        profiles.extend(resp.get("SecurityProfileSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return profiles


def describe_security_profile(security_profile_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_security_profile(
        InstanceId=instance_id, SecurityProfileId=security_profile_id
    )
    return resp["SecurityProfile"]


def list_security_profile_permissions(security_profile_id: str) -> list[str]:
    client = get_connect_client()
    instance_id = get_instance_id()
    perms = []
    params = {"InstanceId": instance_id, "SecurityProfileId": security_profile_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_security_profile_permissions(**params)
        perms.extend(resp.get("Permissions", []))
        token = resp.get("NextToken")
        if not token:
            break
    return perms


def update_security_profile(
    security_profile_id: str,
    security_profile_name: str | None = None,
    description: str | None = None,
    permissions: list[str] | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "SecurityProfileId": security_profile_id}
    if security_profile_name:
        params["SecurityProfileName"] = security_profile_name
    if description is not None:
        params["Description"] = description
    if permissions is not None:
        params["Permissions"] = permissions
    client.update_security_profile(**params)
    return {"status": "success", "security_profile_id": security_profile_id}
