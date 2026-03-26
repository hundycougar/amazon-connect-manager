# Amazon Connect Manager

A web application for viewing and updating Amazon Connect instance configurations, including contact flows, queues, routing profiles, hours of operation, prompts, users, and quick connects.

## Prerequisites

- AWS credentials configured (via `~/.aws/credentials`, environment variables, or IAM role)
- An existing Amazon Connect instance

## Quick Start (Dev Container)

The recommended way to run this project. Requires [Docker](https://docs.docker.com/get-docker/) and a dev container-capable editor (Cursor, VS Code, etc.).

1. Open the project folder in Cursor / VS Code
2. When prompted, click **Reopen in Container** (or run the command `Dev Containers: Reopen in Container`)
3. The container builds with Python 3.12, AWS CLI v2, and all pip dependencies pre-installed
4. Your local `~/.aws` directory is bind-mounted read-only for credential access
5. A `.env` file is created from `.env.example` on first start — edit it with your `CONNECT_INSTANCE_ID`
6. Run the app:

```bash
python run.py
```

Port 8000 is auto-forwarded and opens in your browser.

## Manual Setup (without Dev Container)

Requires Python 3.11+.

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your Connect instance ID and AWS region
python run.py
```

## Configuration

Set these in `.env` or as environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `CONNECT_INSTANCE_ID` | Your Amazon Connect instance ID | *(required)* |
| `AWS_REGION` | AWS region | `us-east-1` |
| `AWS_PROFILE` | AWS CLI profile name | `default` |

You can also configure the instance ID and region from the Settings button in the UI.

## Running

```bash
python run.py
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

## Features

- **Dashboard** — Overview of all resource counts with quick navigation
- **Contact Flows** — View and edit flow JSON content, update names/descriptions
- **Queues** — Manage queue settings, status, max contacts, outbound caller config
- **Routing Profiles** — View associated queues, update concurrency and names
- **Hours of Operation** — Edit schedules, timezones, and day configurations
- **Prompts** — Update prompt names, descriptions, and S3 URIs
- **Users** — Manage identity info, phone config, routing profile assignments
- **Quick Connects** — Update quick connect configurations and names

## Required AWS Permissions

The IAM user/role needs these Connect permissions:

```
connect:ListContactFlows
connect:DescribeContactFlow
connect:UpdateContactFlowContent
connect:UpdateContactFlowName
connect:ListContactFlowModules
connect:DescribeContactFlowModule
connect:UpdateContactFlowModuleContent
connect:ListQueues
connect:DescribeQueue
connect:UpdateQueueName
connect:UpdateQueueHoursOfOperation
connect:UpdateQueueMaxContacts
connect:UpdateQueueOutboundCallerConfig
connect:UpdateQueueStatus
connect:ListRoutingProfiles
connect:DescribeRoutingProfile
connect:ListRoutingProfileQueues
connect:UpdateRoutingProfileName
connect:UpdateRoutingProfileDefaultOutboundQueue
connect:UpdateRoutingProfileConcurrency
connect:AssociateRoutingProfileQueues
connect:DisassociateRoutingProfileQueues
connect:ListHoursOfOperations
connect:DescribeHoursOfOperation
connect:UpdateHoursOfOperation
connect:ListPrompts
connect:DescribePrompt
connect:UpdatePrompt
connect:ListUsers
connect:DescribeUser
connect:UpdateUserIdentityInfo
connect:UpdateUserPhoneConfig
connect:UpdateUserRoutingProfile
connect:UpdateUserSecurityProfiles
connect:ListSecurityProfiles
connect:ListQuickConnects
connect:DescribeQuickConnect
connect:UpdateQuickConnectName
connect:UpdateQuickConnectConfig
connect:DescribeInstance
connect:ListInstances
```

## API Documentation

Once running, visit [http://localhost:8000/docs](http://localhost:8000/docs) for the auto-generated Swagger UI.
