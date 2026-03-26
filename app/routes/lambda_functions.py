from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import lambda_functions as lambda_service

router = APIRouter(prefix="/api/lambda-functions", tags=["Lambda Functions"])


class LambdaAssociation(BaseModel):
    function_arn: str


@router.get("")
def list_lambda_functions():
    return lambda_service.list_lambda_functions()


@router.post("/associate")
def associate_lambda(body: LambdaAssociation):
    return lambda_service.associate_lambda_function(body.function_arn)


@router.post("/disassociate")
def disassociate_lambda(body: LambdaAssociation):
    return lambda_service.disassociate_lambda_function(body.function_arn)
