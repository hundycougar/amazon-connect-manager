from app.aws.client import get_connect_client, get_instance_id


def list_phone_numbers() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    numbers = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_phone_numbers(** params)
        numbers.extend(resp.get("PhoneNumberSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return numbers


def list_phone_numbers_v2() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    instance_arn = _instance_arn(instance_id)
    numbers = []
    params = {"TargetArn": instance_arn, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_phone_numbers_v2(**params)
        numbers.extend(resp.get("ListPhoneNumbersSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return numbers


def describe_phone_number(phone_number_id: str) -> dict:
    client = get_connect_client()
    resp = client.describe_phone_number(PhoneNumberId=phone_number_id)
    return resp.get("ClaimedPhoneNumberSummary", {})


def update_phone_number(phone_number_id: str, target_arn: str | None = None, description: str | None = None) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"PhoneNumberId": phone_number_id}
    if target_arn:
        params["TargetArn"] = target_arn
    else:
        params["TargetArn"] = _instance_arn(instance_id)
    client.update_phone_number(**params)
    return {"status": "success", "phone_number_id": phone_number_id}


def associate_phone_number_contact_flow(phone_number_id: str, contact_flow_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.associate_phone_number_contact_flow(
        PhoneNumberId=phone_number_id,
        InstanceId=instance_id,
        ContactFlowId=contact_flow_id,
    )
    return {"status": "success"}


def _instance_arn(instance_id: str) -> str:
    client = get_connect_client()
    resp = client.describe_instance(InstanceId=instance_id)
    return resp["Instance"]["Arn"]
