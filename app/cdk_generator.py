import json
import re
from datetime import datetime, timezone


def sanitize_id(name: str) -> str:
    clean = re.sub(r'[^a-zA-Z0-9]', '', name.title().replace(' ', '').replace('-', '').replace('_', ''))
    if clean and clean[0].isdigit():
        clean = 'R' + clean
    return clean or 'Resource'


def generate_cdk_project(
    instance_id: str,
    flows: list[dict] | None = None,
    queues: list[dict] | None = None,
    hours: list[dict] | None = None,
    quick_connects: list[dict] | None = None,
    routing_profiles: list[dict] | None = None,
    project_name: str = 'connect-infra',
) -> dict[str, str]:
    """Generate a complete CDK Python project as a dict of filename -> content."""
    files = {}
    stack_name = sanitize_id(project_name) + 'Stack'
    ts = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')

    files['README.md'] = _readme(project_name, ts)
    files['requirements.txt'] = 'aws-cdk-lib>=2.170.0\nconstructs>=10.0.0\n'
    files['cdk.json'] = json.dumps({
        'app': f'python3 app.py',
        'context': {
            '@aws-cdk/core:stackRelativeExports': 'true',
        }
    }, indent=2)

    files['app.py'] = f'''#!/usr/bin/env python3
import aws_cdk as cdk
from stacks.connect_stack import {stack_name}

app = cdk.App()

instance_id = app.node.try_get_context("instance_id") or "{instance_id}"

{stack_name}(app, "{project_name}",
    instance_id=instance_id,
    env=cdk.Environment(
        account=app.node.try_get_context("account"),
        region=app.node.try_get_context("region"),
    ),
)

app.synth()
'''

    files['stacks/__init__.py'] = ''
    files[f'stacks/connect_stack.py'] = _generate_stack(
        stack_name, instance_id, flows, queues, hours, quick_connects, routing_profiles
    )

    if flows:
        files['flow_content/__init__.py'] = ''
        for flow in flows:
            flow_id = sanitize_id(flow.get('Name', flow.get('Id', 'flow')))
            content = flow.get('ContentParsed') or flow.get('Content')
            if isinstance(content, str):
                try:
                    content = json.loads(content)
                except json.JSONDecodeError:
                    pass
            if isinstance(content, dict):
                files[f'flow_content/{flow_id.lower()}.json'] = json.dumps(content, indent=2)
            elif content:
                files[f'flow_content/{flow_id.lower()}.json'] = str(content)

    return files


def _generate_stack(
    stack_name: str,
    instance_id: str,
    flows: list[dict] | None,
    queues: list[dict] | None,
    hours: list[dict] | None,
    quick_connects: list[dict] | None,
    routing_profiles: list[dict] | None,
) -> str:
    lines = [
        'import json',
        'from pathlib import Path',
        'from constructs import Construct',
        'import aws_cdk as cdk',
        'from aws_cdk import aws_connect as connect',
        '',
        '',
        f'class {stack_name}(cdk.Stack):',
        '',
        '    def __init__(self, scope: Construct, construct_id: str, instance_id: str, **kwargs):',
        '        super().__init__(scope, construct_id, **kwargs)',
        '',
        '        instance_arn = f"arn:aws:connect:{self.region}:{self.account}:instance/{instance_id}"',
        '',
    ]

    if hours:
        lines.append('        # --- Hours of Operation ---')
        for h in hours:
            var = sanitize_id(h.get('Name', 'hours'))
            config_items = h.get('Config', [])
            config_str = _format_hours_config(config_items)
            lines.extend([
                f'        self.hours_{var.lower()} = connect.CfnHoursOfOperation(self, "{var}Hours",',
                f'            instance_arn=instance_arn,',
                f'            name="{_escape(h.get("Name", ""))}",',
                f'            time_zone="{h.get("TimeZone", "US/Eastern")}",',
                f'            config={config_str},',
            ])
            if h.get('Description'):
                lines.append(f'            description="{_escape(h["Description"])}",')
            lines.append('        )')
            lines.append('')

    if queues:
        lines.append('        # --- Queues ---')
        for q in queues:
            if q.get('QueueType') == 'AGENT':
                continue
            var = sanitize_id(q.get('Name', 'queue'))
            lines.extend([
                f'        self.queue_{var.lower()} = connect.CfnQueue(self, "{var}Queue",',
                f'            instance_arn=instance_arn,',
                f'            name="{_escape(q.get("Name", ""))}",',
            ])
            if q.get('Description'):
                lines.append(f'            description="{_escape(q["Description"])}",')
            if q.get('HoursOfOperationId'):
                lines.append(f'            hours_of_operation_arn=f"{{instance_arn}}/operating-hours/{q["HoursOfOperationId"]}",')
            if q.get('MaxContacts'):
                lines.append(f'            max_contacts={q["MaxContacts"]},')
            lines.append('        )')
            lines.append('')

    if flows:
        lines.append('        # --- Contact Flows ---')
        lines.append('        flow_dir = Path(__file__).parent.parent / "flow_content"')
        lines.append('')
        for flow in flows:
            var = sanitize_id(flow.get('Name', 'flow'))
            flow_type = flow.get('Type') or flow.get('ContactFlowType') or 'CONTACT_FLOW'
            lines.extend([
                f'        self.flow_{var.lower()} = connect.CfnContactFlow(self, "{var}Flow",',
                f'            instance_arn=instance_arn,',
                f'            name="{_escape(flow.get("Name", ""))}",',
                f'            type="{flow_type}",',
                f'            content=self._load_flow_content(flow_dir / "{var.lower()}.json"),',
            ])
            if flow.get('Description'):
                lines.append(f'            description="{_escape(flow["Description"])}",')
            lines.append('        )')
            lines.append('')

    if quick_connects:
        lines.append('        # --- Quick Connects ---')
        for qc in quick_connects:
            var = sanitize_id(qc.get('Name', 'qc'))
            qc_config = qc.get('QuickConnectConfig', {})
            qc_type = qc_config.get('QuickConnectType', 'PHONE_NUMBER')
            lines.extend([
                f'        self.qc_{var.lower()} = connect.CfnQuickConnect(self, "{var}QuickConnect",',
                f'            instance_arn=instance_arn,',
                f'            name="{_escape(qc.get("Name", ""))}",',
                f'            quick_connect_config=connect.CfnQuickConnect.QuickConnectConfigProperty(',
                f'                quick_connect_type="{qc_type}",',
            ])
            if qc_type == 'PHONE_NUMBER' and qc_config.get('PhoneConfig'):
                lines.append(f'                phone_config=connect.CfnQuickConnect.PhoneNumberQuickConnectConfigProperty(')
                lines.append(f'                    phone_number="{qc_config["PhoneConfig"].get("PhoneNumber", "")}",')
                lines.append(f'                ),')
            lines.extend([
                f'            ),',
            ])
            if qc.get('Description'):
                lines.append(f'            description="{_escape(qc["Description"])}",')
            lines.append('        )')
            lines.append('')

    lines.extend([
        '        # --- Outputs ---',
        '        cdk.CfnOutput(self, "InstanceId", value=instance_id)',
        '',
        '    @staticmethod',
        '    def _load_flow_content(path: Path) -> str:',
        '        if path.exists():',
        '            return path.read_text()',
        '        return json.dumps({"Version": "2019-10-30", "StartAction": "", "Actions": []})',
    ])

    return '\n'.join(lines) + '\n'


def _format_hours_config(config_items: list) -> str:
    if not config_items:
        return '[]'
    items = []
    for c in config_items:
        day = c.get('Day', {})
        start = c.get('StartTime', {})
        end = c.get('EndTime', {})
        day_val = day if isinstance(day, str) else 'MONDAY'
        s_h = start.get('Hours', 0) if isinstance(start, dict) else 0
        s_m = start.get('Minutes', 0) if isinstance(start, dict) else 0
        e_h = end.get('Hours', 0) if isinstance(end, dict) else 0
        e_m = end.get('Minutes', 0) if isinstance(end, dict) else 0
        items.append(
            f'connect.CfnHoursOfOperation.HoursOfOperationConfigProperty('
            f'day="{day_val}", '
            f'start_time=connect.CfnHoursOfOperation.HoursOfOperationTimeSliceProperty(hours={s_h}, minutes={s_m}), '
            f'end_time=connect.CfnHoursOfOperation.HoursOfOperationTimeSliceProperty(hours={e_h}, minutes={e_m})'
            f')'
        )
    return '[\n' + ',\n'.join(f'                {item}' for item in items) + '\n            ]'


def _escape(s: str) -> str:
    return s.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')


def _readme(project_name: str, timestamp: str) -> str:
    return f"""# {project_name}

Amazon Connect infrastructure as CDK (Python).

Generated: {timestamp}

## Setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Deploy

```bash
# Bootstrap (first time only)
cdk bootstrap

# Preview changes
cdk diff

# Deploy
cdk deploy

# Deploy to a different instance
cdk deploy -c instance_id=NEW_INSTANCE_ID -c region=us-west-2
```

## Structure

- `app.py` — CDK app entry point
- `stacks/connect_stack.py` — Main Connect stack with all resources
- `flow_content/` — Contact flow JSON files
"""


def generate_single_flow_cdk(flow: dict, instance_id: str) -> str:
    var = sanitize_id(flow.get('Name', 'flow'))
    flow_type = flow.get('Type') or flow.get('ContactFlowType') or 'CONTACT_FLOW'
    content = flow.get('ContentParsed') or flow.get('Content', '{}')
    if isinstance(content, dict):
        content = json.dumps(content)
    content_escaped = content.replace('\\', '\\\\').replace('"', '\\"')

    return f'''import aws_cdk as cdk
from aws_cdk import aws_connect as connect
from constructs import Construct


class {var}FlowStack(cdk.Stack):

    def __init__(self, scope: Construct, construct_id: str, **kwargs):
        super().__init__(scope, construct_id, **kwargs)

        instance_id = self.node.try_get_context("instance_id") or "{instance_id}"
        instance_arn = f"arn:aws:connect:{{self.region}}:{{self.account}}:instance/{{instance_id}}"

        self.flow = connect.CfnContactFlow(self, "{var}Flow",
            instance_arn=instance_arn,
            name="{_escape(flow.get('Name', ''))}",
            type="{flow_type}",
            content='{content_escaped}',
        )

        cdk.CfnOutput(self, "FlowArn", value=self.flow.attr_contact_flow_arn)
'''
