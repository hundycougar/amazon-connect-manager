import logging
from fastapi import APIRouter
from pydantic import BaseModel
from app.aws import data_tables as dt_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/data-tables", tags=["Data Tables"])


class DataTableCreate(BaseModel):
    name: str
    time_zone: str = "US/Eastern"
    value_lock_level: str = "NONE"
    status: str = "PUBLISHED"
    description: str | None = None


class DataTableValuesFilter(BaseModel):
    record_ids: list[str] | None = None
    primary_attribute_values: list[dict] | None = None


class DataTableValuesUpdate(BaseModel):
    values: list[dict]


@router.get("")
def list_data_tables():
    return dt_service.list_data_tables()


@router.get("/{table_id}")
def get_data_table(table_id: str):
    return dt_service.describe_data_table(table_id)


@router.get("/{table_id}/attributes")
def list_attributes(table_id: str):
    return dt_service.list_data_table_attributes(table_id)


@router.get("/{table_id}/values")
def list_values(table_id: str):
    return dt_service.list_data_table_values(table_id)


@router.post("/{table_id}/values/filter")
def filter_values(table_id: str, body: DataTableValuesFilter):
    return dt_service.list_data_table_values(
        table_id,
        record_ids=body.record_ids,
        primary_attribute_values=body.primary_attribute_values,
    )


@router.put("/{table_id}/values")
def update_values(table_id: str, body: DataTableValuesUpdate):
    logger.info("update_values: table=%s, values=%s", table_id, body.values)
    return dt_service.batch_update_data_table_values(table_id, body.values)


@router.post("")
def create_data_table(body: DataTableCreate):
    return dt_service.create_data_table(
        name=body.name,
        time_zone=body.time_zone,
        value_lock_level=body.value_lock_level,
        status=body.status,
        description=body.description,
    )


@router.delete("/{table_id}")
def delete_data_table(table_id: str):
    return dt_service.delete_data_table(table_id)
