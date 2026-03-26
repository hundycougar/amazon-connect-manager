from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import phone_numbers as pn_service

router = APIRouter(prefix="/api/phone-numbers", tags=["Phone Numbers"])


class PhoneFlowAssociation(BaseModel):
    phone_number_id: str
    contact_flow_id: str


@router.get("")
def list_phone_numbers():
    return pn_service.list_phone_numbers()


@router.get("/v2")
def list_phone_numbers_v2():
    return pn_service.list_phone_numbers_v2()


@router.get("/{phone_number_id}")
def get_phone_number(phone_number_id: str):
    return pn_service.describe_phone_number(phone_number_id)


@router.post("/associate-flow")
def associate_flow(body: PhoneFlowAssociation):
    return pn_service.associate_phone_number_contact_flow(
        body.phone_number_id, body.contact_flow_id
    )
