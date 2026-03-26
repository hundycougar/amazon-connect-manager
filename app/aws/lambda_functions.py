from app.aws.client import get_connect_client, get_instance_id


def list_lambda_functions() -> list[str]:
    client = get_connect_client()
    instance_id = get_instance_id()
    functions = []
    params = {"InstanceId": instance_id, "MaxResults": 25}
    token = None
    while True:
        if token:
            params["NextToken"] = token
        resp = client.list_lambda_functions(**params)
        functions.extend(resp.get("LambdaFunctions", []))
        token = resp.get("NextToken")
        if not token:
            break
    return functions


def associate_lambda_function(function_arn: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.associate_lambda_function(
        InstanceId=instance_id, FunctionArn=function_arn
    )
    return {"status": "success", "function_arn": function_arn}


def disassociate_lambda_function(function_arn: str) -> dict:
    client = get_connect_client()
    instance_id = get_instance_id()
    client.disassociate_lambda_function(
        InstanceId=instance_id, FunctionArn=function_arn
    )
    return {"status": "success", "function_arn": function_arn}
