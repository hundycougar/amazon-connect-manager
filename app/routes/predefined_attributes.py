from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import predefined_attributes as pa_service

router = APIRouter(prefix="/api/predefined-attributes", tags=["Predefined Attributes"])


class PredefinedAttrUpdate(BaseModel):
    values: dict


@router.get("")
def list_predefined_attributes():
    return pa_service.list_predefined_attributes()


@router.get("/{name}")
def get_predefined_attribute(name: str):
    return pa_service.describe_predefined_attribute(name)


@router.put("/{name}")
def update_predefined_attribute(name: str, body: PredefinedAttrUpdate):
    return pa_service.update_predefined_attribute(name, body.values)


@router.delete("/{name}")
def delete_predefined_attribute(name: str):
    return pa_service.delete_predefined_attribute(name)
