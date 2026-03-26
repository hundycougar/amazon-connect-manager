import logging
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pathlib import Path
from botocore.exceptions import (
    BotoCoreError,
    ClientError,
    NoCredentialsError,
    ProfileNotFound,
)

from app.routes import (
    flows, queues, routing_profiles, hours, prompts, users, quick_connects,
    instance, export, phone_numbers, lambda_functions, security_profiles,
    agent_statuses, rules, task_templates, vocabularies, evaluation_forms,
    views, predefined_attributes, data_tables,
)

logger = logging.getLogger(__name__)

app = FastAPI(title="Amazon Connect Manager", version="1.0.0")


@app.exception_handler(NoCredentialsError)
async def no_credentials_handler(request: Request, exc: NoCredentialsError):
    logger.warning("AWS credentials not found: %s", exc)
    return JSONResponse(
        status_code=401,
        content={"detail": "AWS credentials not found. Configure credentials via ~/.aws/credentials, environment variables, or IAM role."},
    )


@app.exception_handler(ProfileNotFound)
async def profile_not_found_handler(request: Request, exc: ProfileNotFound):
    logger.warning("AWS profile not found: %s", exc)
    return JSONResponse(
        status_code=401,
        content={"detail": f"AWS profile not found: {exc}. Check AWS_PROFILE in your .env or clear it to use default credentials."},
    )


@app.exception_handler(ClientError)
async def client_error_handler(request: Request, exc: ClientError):
    code = exc.response["Error"].get("Code", "Unknown")
    message = exc.response["Error"].get("Message", str(exc))
    logger.error("AWS ClientError [%s]: %s", code, message)
    status = 403 if code in ("AccessDeniedException", "UnauthorizedAccess") else 400
    return JSONResponse(
        status_code=status,
        content={"detail": f"AWS error ({code}): {message}"},
    )


@app.exception_handler(BotoCoreError)
async def botocore_error_handler(request: Request, exc: BotoCoreError):
    logger.error("AWS BotoCoreError: %s", exc)
    return JSONResponse(
        status_code=502,
        content={"detail": f"AWS service error: {exc}"},
    )


app.include_router(instance.router)
app.include_router(flows.router)
app.include_router(queues.router)
app.include_router(routing_profiles.router)
app.include_router(hours.router)
app.include_router(prompts.router)
app.include_router(users.router)
app.include_router(quick_connects.router)
app.include_router(phone_numbers.router)
app.include_router(lambda_functions.router)
app.include_router(security_profiles.router)
app.include_router(agent_statuses.router)
app.include_router(rules.router)
app.include_router(task_templates.router)
app.include_router(vocabularies.router)
app.include_router(evaluation_forms.router)
app.include_router(views.router)
app.include_router(predefined_attributes.router)
app.include_router(data_tables.router)
app.include_router(export.router)

static_dir = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")


@app.get("/")
def serve_index():
    return FileResponse(str(static_dir / "index.html"))
