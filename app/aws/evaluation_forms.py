from app.aws.client import get_connect_client, get_instance_id


def list_evaluation_forms() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    forms = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_evaluation_forms(**params)
        forms.extend(resp.get("EvaluationFormSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return forms


def describe_evaluation_form(evaluation_form_id: str, version: int | None = None) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {"InstanceId": instance_id, "EvaluationFormId": evaluation_form_id}
    if version is not None:
        params["EvaluationFormVersion"] = version
    resp = client.describe_evaluation_form(**params)
    return resp["EvaluationForm"]


def update_evaluation_form(
    evaluation_form_id: str,
    evaluation_form_version: int,
    title: str,
    items: list[dict],
    description: str | None = None,
    scoring_strategy: dict | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {
        "InstanceId": instance_id,
        "EvaluationFormId": evaluation_form_id,
        "EvaluationFormVersion": evaluation_form_version,
        "Title": title,
        "Items": items,
    }
    if description is not None:
        params["Description"] = description
    if scoring_strategy:
        params["ScoringStrategy"] = scoring_strategy
    resp = client.update_evaluation_form(**params)
    return {"status": "success", "evaluation_form_id": resp.get("EvaluationFormId")}
