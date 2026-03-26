from app.aws.client import get_connect_client, get_instance_id


def search_vocabularies(state: str | None = None, name_starts_with: str | None = None) -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    vocabs = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    if state:
        params["State"] = state
    if name_starts_with:
        params["NameStartsWith"] = name_starts_with
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.search_vocabularies(**params)
        vocabs.extend(resp.get("VocabularySummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return vocabs


def describe_vocabulary(vocabulary_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_vocabulary(
        InstanceId=instance_id, VocabularyId=vocabulary_id
    )
    return resp["Vocabulary"]


def delete_vocabulary(vocabulary_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.delete_vocabulary(InstanceId=instance_id, VocabularyId=vocabulary_id)
    return {"status": "success", "vocabulary_id": resp.get("VocabularyId"), "state": resp.get("State")}
