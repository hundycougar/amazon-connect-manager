from app.aws.client import get_connect_client, get_instance_id


def list_prompts() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    prompts = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    paginator_token = None
    while True:
        if paginator_token:
            params["NextToken"] = paginator_token
        resp = client.list_prompts(**params)
        prompts.extend(resp.get("PromptSummaryList", []))
        paginator_token = resp.get("NextToken")
        if not paginator_token:
            break
    return prompts


def describe_prompt(prompt_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_prompt(InstanceId=instance_id, PromptId=prompt_id)
    return resp["Prompt"]


def update_prompt(
    prompt_id: str,
    name: str | None = None,
    description: str | None = None,
    s3_uri: str | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "PromptId": prompt_id}
    if name is not None:
        params["Name"] = name
    if description is not None:
        params["Description"] = description
    if s3_uri is not None:
        params["S3Uri"] = s3_uri
    client.update_prompt(**params)
    return {"status": "success", "prompt_id": prompt_id}
