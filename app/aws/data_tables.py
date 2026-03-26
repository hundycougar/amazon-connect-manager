from app.aws.client import get_connect_client, get_instance_id


def list_data_tables() -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    tables = []
    params = {"InstanceId": instance_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_data_tables(**params)
        tables.extend(resp.get("DataTableSummaryList", []))
        token = resp.get("NextToken")
        if not token:
            break
    return tables


def describe_data_table(data_table_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    resp = client.describe_data_table(
        InstanceId=instance_id, DataTableId=data_table_id
    )
    return resp["DataTable"]


def list_data_table_values(
    data_table_id: str,
    record_ids: list[str] | None = None,
    primary_attribute_values: list[dict] | None = None,
) -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    values = []
    params = {"InstanceId": instance_id, "DataTableId": data_table_id, "MaxResults": 100}
    if record_ids:
        params["RecordIds"] = record_ids
    if primary_attribute_values:
        params["PrimaryAttributeValues"] = primary_attribute_values
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_data_table_values(**params)
        values.extend(resp.get("Values", []))
        token = resp.get("NextToken")
        if not token:
            break
    return values


def list_data_table_attributes(data_table_id: str) -> list[dict]:
    client = get_connect_client()
    instance_id = get_instance_id()
    attrs = []
    params = {"InstanceId": instance_id, "DataTableId": data_table_id, "MaxResults": 100}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_data_table_attributes(**params)
        attrs.extend(resp.get("Attributes", []))
        token = resp.get("NextToken")
        if not token:
            break
    return attrs


def _clean_lock_version(lv: dict | None) -> dict | None:
    if not lv or not isinstance(lv, dict):
        return None
    cleaned = {}
    for k, v in lv.items():
        if v is None:
            continue
        cleaned[k] = str(v)
    return cleaned or None


def _sanitize_update_values(values: list[dict], attr_lock_map: dict[str, str]) -> list[dict]:
    sanitized = []
    for v in values:
        attr_name = v["AttributeName"]
        entry = {
            "AttributeName": attr_name,
            "Value": str(v.get("Value", "")),
        }
        if v.get("PrimaryValues"):
            entry["PrimaryValues"] = [
                {"AttributeName": pv["AttributeName"], "Value": str(pv["Value"])}
                for pv in v["PrimaryValues"]
            ]
        lv = _clean_lock_version(v.get("LockVersion")) or {}
        if attr_name in attr_lock_map:
            lv["Attribute"] = attr_lock_map[attr_name]
        if lv:
            entry["LockVersion"] = lv
        sanitized.append(entry)
    return sanitized


def batch_update_data_table_values(data_table_id: str, values: list[dict]) -> dict:
    import logging
    logger = logging.getLogger(__name__)

    client = get_connect_client()
    instance_id = get_instance_id()

    attrs = list_data_table_attributes(data_table_id)
    attr_lock_map = {}
    for a in attrs:
        name = a.get("Name")
        lv = a.get("LockVersion", {})
        attr_lv = lv.get("Attribute")
        if name and attr_lv:
            attr_lock_map[name] = str(attr_lv)

    table_info = describe_data_table(data_table_id)
    table_lv = table_info.get("LockVersion", {}).get("DataTable")
    lock_level = table_info.get("ValueLockLevel", "NONE")

    clean_values = _sanitize_update_values(values, attr_lock_map)

    if table_lv:
        for cv in clean_values:
            cv.setdefault("LockVersion", {})["DataTable"] = str(table_lv)

    logger.info(
        "batch_update: table=%s, lock_level=%s, %d values, attr_locks=%s",
        data_table_id, lock_level, len(clean_values), attr_lock_map,
    )
    logger.debug("Payload: %s", clean_values)

    resp = client.batch_update_data_table_value(
        InstanceId=instance_id,
        DataTableId=data_table_id,
        Values=clean_values,
    )
    failed = resp.get("Failed", [])
    if failed:
        logger.warning("batch_update failures: %s", failed)
    return {
        "successful": resp.get("Successful", []),
        "failed": failed,
    }


def create_data_table(
    name: str,
    time_zone: str,
    value_lock_level: str = "NONE",
    status: str = "PUBLISHED",
    description: str | None = None,
) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    params = {
        "InstanceId": instance_id,
        "Name": name,
        "TimeZone": time_zone,
        "ValueLockLevel": value_lock_level,
        "Status": status,
    }
    if description:
        params["Description"] = description
    resp = client.create_data_table(**params)
    return {
        "status": "success",
        "id": resp.get("Id"),
        "arn": resp.get("Arn"),
    }


def delete_data_table(data_table_id: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.delete_data_table(InstanceId=instance_id, DataTableId=data_table_id)
    return {"status": "success", "data_table_id": data_table_id}
