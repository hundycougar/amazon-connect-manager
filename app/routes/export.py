import io
import json
import zipfile
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.aws.client import get_instance_id
from app.aws import flows as flow_service
from app.aws import queues as queue_service
from app.aws import hours_of_operation as hours_service
from app.aws import quick_connects as qc_service
from app.aws import routing_profiles as rp_service
from app.cdk_generator import generate_cdk_project, generate_single_flow_cdk

router = APIRouter(prefix="/api/export", tags=["Export"])


class SingleFlowExport(BaseModel):
    flow_id: str


class SelectiveExport(BaseModel):
    resource_types: list[str]
    resource_ids: dict[str, list[str]] | None = None


@router.get("/cdk")
def export_full_cdk():
    instance_id = get_instance_id()

    all_flows_summary = flow_service.list_contact_flows()
    flows_detail = []
    for f in all_flows_summary:
        try:
            detail = flow_service.describe_contact_flow(f['Id'])
            flows_detail.append(detail)
        except Exception:
            pass

    queues_detail = []
    for q in queue_service.list_queues():
        try:
            queues_detail.append(queue_service.describe_queue(q['Id']))
        except Exception:
            pass

    hours_detail = []
    for h in hours_service.list_hours_of_operation():
        try:
            hours_detail.append(hours_service.describe_hours_of_operation(h['Id']))
        except Exception:
            pass

    qc_detail = []
    for qc in qc_service.list_quick_connects():
        try:
            qc_detail.append(qc_service.describe_quick_connect(qc['Id']))
        except Exception:
            pass

    rp_detail = []
    for rp in rp_service.list_routing_profiles():
        try:
            rp_detail.append(rp_service.describe_routing_profile(rp['Id']))
        except Exception:
            pass

    files = generate_cdk_project(
        instance_id=instance_id,
        flows=flows_detail,
        queues=queues_detail,
        hours=hours_detail,
        quick_connects=qc_detail,
        routing_profiles=rp_detail,
        project_name='connect-infra',
    )

    return _zip_response(files, 'connect-infra.zip')


@router.post("/cdk/flow")
def export_single_flow_cdk(body: SingleFlowExport):
    instance_id = get_instance_id()
    flow = flow_service.describe_contact_flow(body.flow_id)
    code = generate_single_flow_cdk(flow, instance_id)
    content = flow.get('ContentParsed') or flow.get('Content', '{}')
    if isinstance(content, dict):
        content = json.dumps(content, indent=2)

    flow_name = flow.get('Name', 'flow').replace(' ', '_').lower()
    files = {
        f'{flow_name}_stack.py': code,
        f'{flow_name}_content.json': content,
    }

    return _zip_response(files, f'{flow_name}_cdk.zip')


@router.post("/cdk/selective")
def export_selective_cdk(body: SelectiveExport):
    instance_id = get_instance_id()
    selected = set(body.resource_types)
    ids = body.resource_ids or {}

    flows_detail = None
    queues_detail = None
    hours_detail = None
    qc_detail = None
    rp_detail = None

    if "flows" in selected:
        flow_ids = ids.get("flows")
        if flow_ids:
            flows_detail = [flow_service.describe_contact_flow(fid) for fid in flow_ids]
        else:
            flows_detail = []
            for f in flow_service.list_contact_flows():
                try:
                    flows_detail.append(flow_service.describe_contact_flow(f["Id"]))
                except Exception:
                    pass

    if "queues" in selected:
        queue_ids = ids.get("queues")
        if queue_ids:
            queues_detail = [queue_service.describe_queue(qid) for qid in queue_ids]
        else:
            queues_detail = []
            for q in queue_service.list_queues():
                try:
                    queues_detail.append(queue_service.describe_queue(q["Id"]))
                except Exception:
                    pass

    if "hours" in selected:
        hours_detail = []
        for h in hours_service.list_hours_of_operation():
            try:
                hours_detail.append(hours_service.describe_hours_of_operation(h["Id"]))
            except Exception:
                pass

    if "quick_connects" in selected:
        qc_detail = []
        for qc in qc_service.list_quick_connects():
            try:
                qc_detail.append(qc_service.describe_quick_connect(qc["Id"]))
            except Exception:
                pass

    if "routing_profiles" in selected:
        rp_detail = []
        for rp in rp_service.list_routing_profiles():
            try:
                rp_detail.append(rp_service.describe_routing_profile(rp["Id"]))
            except Exception:
                pass

    files = generate_cdk_project(
        instance_id=instance_id,
        flows=flows_detail,
        queues=queues_detail,
        hours=hours_detail,
        quick_connects=qc_detail,
        routing_profiles=rp_detail,
        project_name="connect-infra",
    )

    return _zip_response(files, "connect-infra-selective.zip")


def _zip_response(files: dict[str, str], filename: str) -> StreamingResponse:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as zf:
        for path, content in files.items():
            zf.writestr(path, content)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type='application/zip',
        headers={'Content-Disposition': f'attachment; filename="{filename}"'},
    )
