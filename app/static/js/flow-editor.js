const ACTION_COLORS = {
    MessageParticipant: '#6366f1',
    PlayPrompt: '#6366f1',
    GetParticipantInput: '#f59e0b',
    StoreUserInput: '#f59e0b',
    CheckAttribute: '#8b5cf6',
    CheckContactAttributes: '#8b5cf6',
    CheckHoursOfOperation: '#8b5cf6',
    Compare: '#8b5cf6',
    TransferContactToQueue: '#22c55e',
    TransferToQueue: '#22c55e',
    TransferParticipantToThirdParty: '#22c55e',
    TransferToPhoneNumber: '#22c55e',
    TransferToFlow: '#22c55e',
    DisconnectParticipant: '#ef4444',
    EndFlowExecution: '#ef4444',
    InvokeLambdaFunction: '#f97316',
    InvokeFlowModule: '#f97316',
    UpdateContactAttributes: '#0ea5e9',
    CopyContactAttributes: '#0ea5e9',
    SetAttributes: '#0ea5e9',
    SetWorkingQueue: '#14b8a6',
    SetQueue: '#14b8a6',
    SetVoice: '#14b8a6',
    SetLoggingBehavior: '#14b8a6',
    SetRecordingBehavior: '#14b8a6',
    SetContactAttributes: '#0ea5e9',
    Wait: '#64748b',
    Loop: '#a855f7',
    Repeat: '#a855f7',
};

const ACTION_LABELS = {
    MessageParticipant: 'Play Message',
    PlayPrompt: 'Play Prompt',
    GetParticipantInput: 'Get Input',
    StoreUserInput: 'Store Input',
    CheckAttribute: 'Check Attribute',
    CheckContactAttributes: 'Check Attributes',
    CheckHoursOfOperation: 'Check Hours',
    Compare: 'Compare',
    TransferContactToQueue: 'Transfer to Queue',
    TransferToQueue: 'Transfer to Queue',
    TransferParticipantToThirdParty: 'Transfer External',
    TransferToPhoneNumber: 'Transfer to Phone',
    TransferToFlow: 'Transfer to Flow',
    DisconnectParticipant: 'Disconnect',
    EndFlowExecution: 'End Flow',
    InvokeLambdaFunction: 'Invoke Lambda',
    InvokeFlowModule: 'Invoke Module',
    UpdateContactAttributes: 'Set Attributes',
    CopyContactAttributes: 'Copy Attributes',
    SetAttributes: 'Set Attributes',
    SetContactAttributes: 'Set Attributes',
    SetWorkingQueue: 'Set Queue',
    SetQueue: 'Set Queue',
    SetVoice: 'Set Voice',
    SetLoggingBehavior: 'Set Logging',
    SetRecordingBehavior: 'Set Recording',
    Wait: 'Wait',
    Loop: 'Loop',
    Repeat: 'Repeat',
};

class FlowEditor {
    constructor(container, flowData) {
        this.container = container;
        this.flowData = flowData;
        this.nodes = new Map();
        this.connections = [];
        this.selectedNode = null;
        this.dragNode = null;
        this.dragOffset = { x: 0, y: 0 };
        this.pan = { x: 0, y: 0 };
        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };
        this.zoom = 1;
        this.onNodeSelect = null;
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.classList.add('flow-canvas-wrapper');

        this.toolbar = document.createElement('div');
        this.toolbar.className = 'flow-toolbar';
        this.toolbar.innerHTML = `
            <button class="btn btn-outline btn-sm" onclick="flowEditor.zoomIn()" title="Zoom In">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </button>
            <button class="btn btn-outline btn-sm" onclick="flowEditor.zoomOut()" title="Zoom Out">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </button>
            <button class="btn btn-outline btn-sm" onclick="flowEditor.fitView()" title="Fit View">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
            </button>
            <span class="flow-zoom-label" id="flow-zoom-label">100%</span>
            <div style="flex:1"></div>
            <button class="btn btn-outline btn-sm" onclick="flowEditor.addNode()" title="Add Action">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add Action
            </button>
        `;
        this.container.appendChild(this.toolbar);

        this.canvas = document.createElement('div');
        this.canvas.className = 'flow-canvas';
        this.container.appendChild(this.canvas);

        this.svgLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svgLayer.classList.add('flow-svg-layer');
        this.canvas.appendChild(this.svgLayer);

        this.nodeLayer = document.createElement('div');
        this.nodeLayer.className = 'flow-node-layer';
        this.canvas.appendChild(this.nodeLayer);

        this.setupEvents();
        this.parseFlow();
        this.render();
        requestAnimationFrame(() => this.fitView());
    }

    setupEvents() {
        this.canvas.addEventListener('mousedown', (e) => {
            if (e.target === this.canvas || e.target === this.svgLayer || e.target === this.nodeLayer) {
                this.isPanning = true;
                this.panStart = { x: e.clientX - this.pan.x, y: e.clientY - this.pan.y };
                this.canvas.style.cursor = 'grabbing';
                this.deselectNode();
            }
        });

        window.addEventListener('mousemove', (e) => {
            if (this.isPanning) {
                this.pan.x = e.clientX - this.panStart.x;
                this.pan.y = e.clientY - this.panStart.y;
                this.updateTransform();
            }
            if (this.dragNode) {
                const rect = this.canvas.getBoundingClientRect();
                const x = (e.clientX - rect.left - this.pan.x) / this.zoom - this.dragOffset.x;
                const y = (e.clientY - rect.top - this.pan.y) / this.zoom - this.dragOffset.y;
                this.dragNode.x = Math.round(x / 20) * 20;
                this.dragNode.y = Math.round(y / 20) * 20;
                this.renderNode(this.dragNode);
                this.renderConnections();
            }
        });

        window.addEventListener('mouseup', () => {
            this.isPanning = false;
            this.dragNode = null;
            this.canvas.style.cursor = 'grab';
        });

        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            const newZoom = Math.min(2, Math.max(0.2, this.zoom * delta));
            const rect = this.canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            this.pan.x = mx - (mx - this.pan.x) * (newZoom / this.zoom);
            this.pan.y = my - (my - this.pan.y) * (newZoom / this.zoom);
            this.zoom = newZoom;
            this.updateTransform();
            document.getElementById('flow-zoom-label').textContent = Math.round(this.zoom * 100) + '%';
        }, { passive: false });
    }

    updateTransform() {
        const t = `translate(${this.pan.x}px, ${this.pan.y}px) scale(${this.zoom})`;
        this.nodeLayer.style.transform = t;
        this.svgLayer.style.transform = t;
    }

    parseFlow() {
        if (!this.flowData || !this.flowData.Actions) return;
        const actions = this.flowData.Actions;
        const startId = this.flowData.StartAction;

        const levels = new Map();
        const visited = new Set();

        const assignLevel = (id, level) => {
            if (!id || visited.has(id)) return;
            visited.add(id);
            const current = levels.get(id) || 0;
            levels.set(id, Math.max(current, level));
            const action = actions.find(a => a.Identifier === id);
            if (!action) return;
            const transitions = action.Transitions || {};
            if (transitions.NextAction) assignLevel(transitions.NextAction, level + 1);
            (transitions.Errors || []).forEach(e => assignLevel(e.NextAction, level + 1));
            (transitions.Conditions || []).forEach(c => assignLevel(c.NextAction, level + 1));
        };

        assignLevel(startId, 0);
        actions.forEach(a => { if (!visited.has(a.Identifier)) assignLevel(a.Identifier, visited.size); });

        const levelGroups = new Map();
        levels.forEach((level, id) => {
            if (!levelGroups.has(level)) levelGroups.set(level, []);
            levelGroups.get(level).push(id);
        });

        actions.forEach(action => {
            const level = levels.get(action.Identifier) || 0;
            const group = levelGroups.get(level) || [action.Identifier];
            const idx = group.indexOf(action.Identifier);
            const groupWidth = group.length * 280;

            this.nodes.set(action.Identifier, {
                id: action.Identifier,
                type: action.Type,
                parameters: action.Parameters || {},
                transitions: action.Transitions || {},
                x: (idx * 280) - groupWidth / 2 + 500,
                y: level * 160 + 40,
                isStart: action.Identifier === startId,
            });
        });

        actions.forEach(action => {
            const t = action.Transitions || {};
            if (t.NextAction && this.nodes.has(t.NextAction)) {
                this.connections.push({ from: action.Identifier, to: t.NextAction, label: 'Next', type: 'default' });
            }
            (t.Errors || []).forEach(err => {
                if (err.NextAction && this.nodes.has(err.NextAction)) {
                    this.connections.push({ from: action.Identifier, to: err.NextAction, label: err.ErrorType || 'Error', type: 'error' });
                }
            });
            (t.Conditions || []).forEach((cond, i) => {
                if (cond.NextAction && this.nodes.has(cond.NextAction)) {
                    const label = cond.Condition?.Operands?.[0] || `Condition ${i + 1}`;
                    this.connections.push({ from: action.Identifier, to: cond.NextAction, label, type: 'condition' });
                }
            });
        });
    }

    render() {
        this.nodeLayer.innerHTML = '';
        this.nodes.forEach(node => this.renderNode(node));
        this.renderConnections();
    }

    renderNode(node) {
        let el = document.getElementById(`node-${node.id}`);
        if (!el) {
            el = document.createElement('div');
            el.id = `node-${node.id}`;
            el.className = 'flow-node';
            this.nodeLayer.appendChild(el);

            el.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                const rect = this.canvas.getBoundingClientRect();
                this.dragOffset = {
                    x: (e.clientX - rect.left - this.pan.x) / this.zoom - node.x,
                    y: (e.clientY - rect.top - this.pan.y) / this.zoom - node.y,
                };
                this.dragNode = node;
                this.selectNode(node);
            });
        }

        const color = ACTION_COLORS[node.type] || '#64748b';
        const label = ACTION_LABELS[node.type] || node.type;
        const paramSummary = this.getParamSummary(node);

        el.style.left = node.x + 'px';
        el.style.top = node.y + 'px';
        el.style.borderColor = this.selectedNode?.id === node.id ? '#fff' : color;
        el.innerHTML = `
            <div class="flow-node-header" style="background:${color}">
                ${node.isStart ? '<span class="flow-start-badge">START</span>' : ''}
                <span class="flow-node-type">${label}</span>
            </div>
            <div class="flow-node-body">
                <div class="flow-node-id">${node.id.substring(0, 20)}...</div>
                ${paramSummary ? `<div class="flow-node-param">${paramSummary}</div>` : ''}
            </div>
            <div class="flow-node-ports">
                ${this.getOutputPorts(node).map(p =>
                    `<div class="flow-port flow-port-${p.type}"><span class="flow-port-dot" style="background:${p.type === 'error' ? '#ef4444' : p.type === 'condition' ? '#f59e0b' : '#22c55e'}"></span>${p.label}</div>`
                ).join('')}
            </div>`;
    }

    getParamSummary(node) {
        const p = node.parameters;
        if (!p) return '';
        if (p.Text) return this.truncate(p.Text, 40);
        if (p.PromptId) return `Prompt: ${this.truncate(p.PromptId, 25)}`;
        if (p.QueueId) return `Queue: ${this.truncate(p.QueueId, 25)}`;
        if (p.LambdaFunctionArn) return `Lambda: ${this.truncate(p.LambdaFunctionArn.split(':').pop(), 30)}`;
        if (p.PhoneNumber) return p.PhoneNumber;
        if (p.Attributes) return `${Object.keys(p.Attributes).length} attribute(s)`;
        return '';
    }

    truncate(s, n) {
        if (!s) return '';
        return s.length > n ? s.substring(0, n) + '...' : s;
    }

    getOutputPorts(node) {
        const ports = [];
        const t = node.transitions;
        if (t.NextAction) ports.push({ label: 'Success', type: 'default' });
        (t.Errors || []).forEach(e => ports.push({ label: e.ErrorType || 'Error', type: 'error' }));
        (t.Conditions || []).forEach((c, i) => {
            ports.push({ label: c.Condition?.Operands?.[0] || `Cond ${i + 1}`, type: 'condition' });
        });
        return ports;
    }

    renderConnections() {
        while (this.svgLayer.firstChild) this.svgLayer.removeChild(this.svgLayer.firstChild);

        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        ['#22c55e', '#ef4444', '#f59e0b'].forEach((color, i) => {
            const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
            marker.setAttribute('id', `arrow-${i}`);
            marker.setAttribute('viewBox', '0 0 10 10');
            marker.setAttribute('refX', '10');
            marker.setAttribute('refY', '5');
            marker.setAttribute('markerWidth', '8');
            marker.setAttribute('markerHeight', '8');
            marker.setAttribute('orient', 'auto-start-reverse');
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z');
            path.setAttribute('fill', color);
            marker.appendChild(path);
            defs.appendChild(marker);
        });
        this.svgLayer.appendChild(defs);

        this.connections.forEach(conn => {
            const from = this.nodes.get(conn.from);
            const to = this.nodes.get(conn.to);
            if (!from || !to) return;

            const nodeWidth = 220;
            const nodeHeight = 100;
            const x1 = from.x + nodeWidth / 2;
            const y1 = from.y + nodeHeight;
            const x2 = to.x + nodeWidth / 2;
            const y2 = to.y;

            const color = conn.type === 'error' ? '#ef4444' : conn.type === 'condition' ? '#f59e0b' : '#22c55e';
            const markerIdx = conn.type === 'error' ? 1 : conn.type === 'condition' ? 2 : 0;

            const midY = (y1 + y2) / 2;
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`);
            path.setAttribute('stroke', color);
            path.setAttribute('stroke-width', '2');
            path.setAttribute('fill', 'none');
            path.setAttribute('opacity', '0.6');
            path.setAttribute('marker-end', `url(#arrow-${markerIdx})`);
            this.svgLayer.appendChild(path);
        });
    }

    selectNode(node) {
        this.selectedNode = node;
        this.nodes.forEach(n => this.renderNode(n));
        if (this.onNodeSelect) this.onNodeSelect(node);
    }

    deselectNode() {
        this.selectedNode = null;
        this.nodes.forEach(n => this.renderNode(n));
        if (this.onNodeSelect) this.onNodeSelect(null);
    }

    zoomIn() {
        this.zoom = Math.min(2, this.zoom * 1.2);
        this.updateTransform();
        document.getElementById('flow-zoom-label').textContent = Math.round(this.zoom * 100) + '%';
    }

    zoomOut() {
        this.zoom = Math.max(0.2, this.zoom / 1.2);
        this.updateTransform();
        document.getElementById('flow-zoom-label').textContent = Math.round(this.zoom * 100) + '%';
    }

    fitView() {
        if (this.nodes.size === 0) return;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.nodes.forEach(n => {
            minX = Math.min(minX, n.x);
            minY = Math.min(minY, n.y);
            maxX = Math.max(maxX, n.x + 220);
            maxY = Math.max(maxY, n.y + 100);
        });
        const rect = this.canvas.getBoundingClientRect();
        const padding = 60;
        const contentW = maxX - minX + padding * 2;
        const contentH = maxY - minY + padding * 2;
        this.zoom = Math.min(1.2, Math.min(rect.width / contentW, rect.height / contentH));
        this.pan.x = (rect.width - contentW * this.zoom) / 2 - minX * this.zoom + padding * this.zoom;
        this.pan.y = (rect.height - contentH * this.zoom) / 2 - minY * this.zoom + padding * this.zoom;
        this.updateTransform();
        document.getElementById('flow-zoom-label').textContent = Math.round(this.zoom * 100) + '%';
    }

    addNode() {
        const types = Object.keys(ACTION_LABELS);
        let html = '<div class="form-group"><label>Action Type</label><select class="form-control" id="new-action-type">';
        types.forEach(t => { html += `<option value="${t}">${ACTION_LABELS[t]} (${t})</option>`; });
        html += '</select></div>';
        html += '<div class="form-group"><label>Identifier</label><input class="form-control" id="new-action-id" value="action-' + Date.now() + '"></div>';

        openModal('Add Action', html,
            '<button class="btn btn-outline" onclick="closeModal()">Cancel</button>' +
            '<button class="btn btn-primary" onclick="flowEditor.confirmAddNode()">Add</button>'
        );
    }

    confirmAddNode() {
        const type = document.getElementById('new-action-type').value;
        const id = document.getElementById('new-action-id').value.trim();
        if (!id) { toast('Identifier required', 'error'); return; }
        if (this.nodes.has(id)) { toast('Identifier already exists', 'error'); return; }

        let maxY = 0;
        this.nodes.forEach(n => { maxY = Math.max(maxY, n.y); });

        const node = { id, type, parameters: {}, transitions: {}, x: 400, y: maxY + 180, isStart: false };
        this.nodes.set(id, node);

        if (!this.flowData.Actions) this.flowData.Actions = [];
        this.flowData.Actions.push({ Identifier: id, Type: type, Parameters: {}, Transitions: {} });

        this.renderNode(node);
        this.renderConnections();
        closeModal();
        toast('Action added', 'success');
    }

    updateNodeFromPanel(nodeId, params, transitions) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        node.parameters = params;
        node.transitions = transitions;

        const action = this.flowData.Actions.find(a => a.Identifier === nodeId);
        if (action) {
            action.Parameters = params;
            action.Transitions = transitions;
        }

        this.connections = [];
        this.flowData.Actions.forEach(a => {
            const t = a.Transitions || {};
            if (t.NextAction && this.nodes.has(t.NextAction)) {
                this.connections.push({ from: a.Identifier, to: t.NextAction, label: 'Next', type: 'default' });
            }
            (t.Errors || []).forEach(err => {
                if (err.NextAction && this.nodes.has(err.NextAction)) {
                    this.connections.push({ from: a.Identifier, to: err.NextAction, label: err.ErrorType || 'Error', type: 'error' });
                }
            });
            (t.Conditions || []).forEach((cond, i) => {
                if (cond.NextAction && this.nodes.has(cond.NextAction)) {
                    this.connections.push({ from: a.Identifier, to: cond.NextAction, label: cond.Condition?.Operands?.[0] || `Condition ${i+1}`, type: 'condition' });
                }
            });
        });

        this.renderNode(node);
        this.renderConnections();
    }

    deleteNode(nodeId) {
        this.nodes.delete(nodeId);
        this.flowData.Actions = this.flowData.Actions.filter(a => a.Identifier !== nodeId);
        if (this.flowData.StartAction === nodeId) this.flowData.StartAction = this.flowData.Actions[0]?.Identifier || '';

        this.flowData.Actions.forEach(a => {
            const t = a.Transitions || {};
            if (t.NextAction === nodeId) t.NextAction = null;
            if (t.Errors) t.Errors = t.Errors.filter(e => e.NextAction !== nodeId);
            if (t.Conditions) t.Conditions = t.Conditions.filter(c => c.NextAction !== nodeId);
        });

        this.connections = this.connections.filter(c => c.from !== nodeId && c.to !== nodeId);
        const el = document.getElementById(`node-${nodeId}`);
        if (el) el.remove();
        this.renderConnections();
        this.deselectNode();
    }

    setStartAction(nodeId) {
        const oldStart = this.flowData.StartAction;
        this.flowData.StartAction = nodeId;
        this.nodes.forEach(n => { n.isStart = n.id === nodeId; });
        if (oldStart && this.nodes.has(oldStart)) this.renderNode(this.nodes.get(oldStart));
        if (this.nodes.has(nodeId)) this.renderNode(this.nodes.get(nodeId));
    }

    exportFlow() {
        return JSON.parse(JSON.stringify(this.flowData));
    }
}

window.FlowEditor = FlowEditor;
