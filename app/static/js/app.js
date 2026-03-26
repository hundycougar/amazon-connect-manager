const API = {
    async get(url) {
        const res = await fetch(url);
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: res.statusText }));
            throw new Error(err.detail || 'Request failed');
        }
        return res.json();
    },
    async put(url, data) {
        const res = await fetch(url, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: res.statusText }));
            throw new Error(err.detail || 'Request failed');
        }
        return res.json();
    },
    async post(url, data) {
        const res = await fetch(url, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: res.statusText }));
            throw new Error(err.detail || 'Request failed');
        }
        return res.json();
    },
};

// --- Toast ---
function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, 4000);
}

// --- Modal ---
function openModal(title, bodyHtml, footerHtml = '') {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    document.getElementById('modal-footer').innerHTML = footerHtml;
    document.getElementById('modal-overlay').classList.add('active');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
});

// --- Navigation ---
let currentSection = 'dashboard';
const titles = {
    dashboard: 'Dashboard',
    flows: 'Contact Flows',
    queues: 'Queues',
    routing: 'Routing Profiles',
    hours: 'Hours of Operation',
    prompts: 'Prompts',
    users: 'Users',
    'quick-connects': 'Quick Connects',
    'phone-numbers': 'Phone Numbers',
    'lambda-functions': 'Lambda Functions',
    'security-profiles': 'Security Profiles',
    'agent-statuses': 'Agent Statuses',
    'rules': 'Rules',
    'task-templates': 'Task Templates',
    'vocabularies': 'Vocabularies',
    'eval-forms': 'Evaluation Forms',
    'views': 'Views',
    'predefined-attrs': 'Predefined Attributes',
    'data-tables': 'Data Tables',
};

document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        navigateTo(item.dataset.section);
    });
});

function navigateTo(section) {
    currentSection = section;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelector(`.nav-item[data-section="${section}"]`)?.classList.add('active');
    document.getElementById('page-title').textContent = titles[section] || section;
    loadSection(section);
}

document.getElementById('btn-refresh').addEventListener('click', () => loadSection(currentSection));
document.getElementById('btn-settings').addEventListener('click', showSettings);

// --- Loading / Empty ---
function showLoading() {
    return '<div class="loading-state"><div class="spinner"></div><span>Loading...</span></div>';
}

function showEmpty(msg = 'No items found') {
    return `<div class="empty-state"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg><p>${msg}</p></div>`;
}

// --- Section loader ---
async function loadSection(section) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        switch (section) {
            case 'dashboard': await loadDashboard(); break;
            case 'flows': await loadFlows(); break;
            case 'queues': await loadQueues(); break;
            case 'routing': await loadRoutingProfiles(); break;
            case 'hours': await loadHours(); break;
            case 'prompts': await loadPrompts(); break;
            case 'users': await loadUsers(); break;
            case 'quick-connects': await loadQuickConnects(); break;
            case 'phone-numbers': await loadGenericList('/api/phone-numbers', 'PhoneNumber', 'PhoneNumberType'); break;
            case 'lambda-functions': await loadLambdaFunctions(); break;
            case 'security-profiles': await loadGenericList('/api/security-profiles', 'Name', 'Id'); break;
            case 'agent-statuses': await loadGenericList('/api/agent-statuses', 'Name', 'Type'); break;
            case 'rules': await loadGenericList('/api/rules', 'Name', 'PublishStatus'); break;
            case 'task-templates': await loadGenericList('/api/task-templates', 'Name', 'Status'); break;
            case 'vocabularies': await loadGenericList('/api/vocabularies', 'Name', 'State'); break;
            case 'eval-forms': await loadGenericList('/api/evaluation-forms', 'Title', 'ActiveVersion'); break;
            case 'views': await loadGenericList('/api/views', 'Name', 'Type'); break;
            case 'predefined-attrs': await loadGenericList('/api/predefined-attributes', 'Name', 'LastModifiedTime'); break;
            case 'data-tables': await loadDataTables(); break;
        }
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

// --- Dashboard ---
async function loadDashboard() {
    const area = document.getElementById('content-area');
    area.innerHTML = `
        <div class="dashboard-grid">
            <div class="stat-card" onclick="navigateTo('flows')">
                <div class="stat-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> Contact Flows</div>
                <div class="stat-value loading" id="stat-flows">Loading...</div>
            </div>
            <div class="stat-card" onclick="navigateTo('queues')">
                <div class="stat-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg> Queues</div>
                <div class="stat-value loading" id="stat-queues">Loading...</div>
            </div>
            <div class="stat-card" onclick="navigateTo('routing')">
                <div class="stat-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49"/></svg> Routing Profiles</div>
                <div class="stat-value loading" id="stat-routing">Loading...</div>
            </div>
            <div class="stat-card" onclick="navigateTo('hours')">
                <div class="stat-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Hours of Operation</div>
                <div class="stat-value loading" id="stat-hours">Loading...</div>
            </div>
            <div class="stat-card" onclick="navigateTo('prompts')">
                <div class="stat-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/></svg> Prompts</div>
                <div class="stat-value loading" id="stat-prompts">Loading...</div>
            </div>
            <div class="stat-card" onclick="navigateTo('users')">
                <div class="stat-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> Users</div>
                <div class="stat-value loading" id="stat-users">Loading...</div>
            </div>
            <div class="stat-card" onclick="navigateTo('quick-connects')">
                <div class="stat-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/></svg> Quick Connects</div>
                <div class="stat-value loading" id="stat-qc">Loading...</div>
            </div>
        </div>`;

    const endpoints = [
        ['stat-flows', '/api/flows'],
        ['stat-queues', '/api/queues'],
        ['stat-routing', '/api/routing-profiles'],
        ['stat-hours', '/api/hours'],
        ['stat-prompts', '/api/prompts'],
        ['stat-users', '/api/users'],
        ['stat-qc', '/api/quick-connects'],
    ];

    for (const [id, url] of endpoints) {
        API.get(url).then(data => {
            const el = document.getElementById(id);
            if (el) { el.textContent = Array.isArray(data) ? data.length : '—'; el.classList.remove('loading'); }
        }).catch(() => {
            const el = document.getElementById(id);
            if (el) { el.textContent = '—'; el.classList.remove('loading'); }
        });
    }
}

// --- Contact Flows ---
async function loadFlows() {
    const data = await API.get('/api/flows');
    const area = document.getElementById('content-area');
    if (!data.length) { area.innerHTML = showEmpty('No contact flows found'); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search flows..." id="search-flows"></div>
        <div class="resource-list" id="flows-list">
            ${data.map(f => `
                <div class="resource-item" onclick="viewFlow('${f.Id}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(f.Name)}</div>
                        <div class="resource-meta">${f.ContactFlowType || ''} &middot; ${f.Id}</div>
                    </div>
                    <div class="resource-actions">
                        <span class="badge badge-accent">${f.ContactFlowType || 'FLOW'}</span>
                    </div>
                </div>`).join('')}
        </div>`;
    setupSearch('search-flows', 'flows-list');
}

let flowEditor = null;
let currentFlowId = null;
let currentFlowData = null;

async function viewFlow(flowId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const flow = await API.get(`/api/flows/${flowId}`);
        currentFlowId = flowId;
        currentFlowData = flow;
        const contentStr = flow.ContentParsed ? JSON.stringify(flow.ContentParsed, null, 2) : (flow.Content || '');

        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="closeFlowEditor(); loadSection('flows')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(flow.Name)}</h2>
                <span class="badge badge-accent">${flow.Type || flow.ContactFlowType || ''}</span>
                <div style="flex:1"></div>
                <button class="btn btn-outline btn-sm" onclick="exportFlowCdk('${flowId}', '${esc(flow.Name)}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Export CDK
                </button>
            </div>
            <div class="tabs" style="margin-bottom:0">
                <button class="tab active" onclick="showFlowTab(this, 'visual')">Visual Editor</button>
                <button class="tab" onclick="showFlowTab(this, 'json')">JSON Editor</button>
                <button class="tab" onclick="showFlowTab(this, 'settings')">Settings</button>
            </div>
            <div id="flow-tab-visual">
                <div class="flow-editor-layout">
                    <div class="flow-editor-main">
                        <div id="flow-canvas-container"></div>
                    </div>
                    <div class="flow-editor-panel">
                        <div class="flow-panel-header">Properties</div>
                        <div class="flow-panel-body" id="flow-props-panel">
                            <div class="flow-panel-empty">Click a node to edit its properties</div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="flow-tab-json" style="display:none;margin-top:16px">
                <div class="card">
                    <div class="card-header">
                        <h3>Flow Content (JSON)</h3>
                        <div style="display:flex;gap:6px">
                            <button class="btn btn-outline btn-sm" onclick="syncJsonFromVisual()">Sync from Visual</button>
                            <button class="btn btn-primary btn-sm" onclick="saveFlowContent('${flowId}')">Save to AWS</button>
                        </div>
                    </div>
                    <textarea class="form-control json-editor" id="flow-content-editor">${esc(contentStr)}</textarea>
                </div>
            </div>
            <div id="flow-tab-settings" style="display:none;margin-top:16px">
                <div class="card">
                    <div class="card-header"><h3>Update Name / Description</h3></div>
                    <div class="form-group">
                        <label>Name</label>
                        <input class="form-control" id="flow-name" value="${esc(flow.Name || '')}">
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <input class="form-control" id="flow-desc" value="${esc(flow.Description || '')}">
                    </div>
                    <button class="btn btn-primary" onclick="saveFlowName('${flowId}')">Update Name</button>
                </div>
            </div>`;

        const flowContent = flow.ContentParsed || (typeof flow.Content === 'string' ? JSON.parse(flow.Content) : flow.Content) || { Version: '2019-10-30', StartAction: '', Actions: [] };
        flowEditor = new FlowEditor(document.getElementById('flow-canvas-container'), flowContent);
        flowEditor.onNodeSelect = (node) => renderFlowPropsPanel(node);
        window.flowEditor = flowEditor;

    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error loading flow: ${e.message}</p></div>`;
    }
}

function closeFlowEditor() {
    flowEditor = null;
    window.flowEditor = null;
    currentFlowId = null;
    currentFlowData = null;
}

function showFlowTab(el, tab) {
    el.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    ['visual', 'json', 'settings'].forEach(id => {
        const tabEl = document.getElementById(`flow-tab-${id}`);
        if (tabEl) tabEl.style.display = id === tab ? '' : 'none';
    });
    if (tab === 'visual' && flowEditor) {
        requestAnimationFrame(() => flowEditor.fitView());
    }
}

function syncJsonFromVisual() {
    if (!flowEditor) return;
    const exported = flowEditor.exportFlow();
    document.getElementById('flow-content-editor').value = JSON.stringify(exported, null, 2);
    toast('JSON synced from visual editor', 'info');
}

function renderFlowPropsPanel(node) {
    const panel = document.getElementById('flow-props-panel');
    if (!node) {
        panel.innerHTML = '<div class="flow-panel-empty">Click a node to edit its properties</div>';
        return;
    }

    const allNodeIds = [];
    if (flowEditor) flowEditor.nodes.forEach(n => { if (n.id !== node.id) allNodeIds.push(n.id); });
    const nodeOptions = allNodeIds.map(id => `<option value="${id}">${id.substring(0, 30)}</option>`).join('');

    panel.innerHTML = `
        <div class="form-group">
            <label>Type</label>
            <div class="badge badge-accent" style="margin-top:2px">${node.type}</div>
        </div>
        <div class="form-group">
            <label>Identifier</label>
            <input class="form-control" value="${esc(node.id)}" disabled style="font-size:11px;font-family:monospace">
        </div>
        ${node.isStart ? '<div class="badge badge-success" style="margin-bottom:12px">Start Action</div>' : `<button class="btn btn-outline btn-sm" style="margin-bottom:12px" onclick="flowEditor.setStartAction('${node.id}'); renderFlowPropsPanel(flowEditor.nodes.get('${node.id}'))">Set as Start</button>`}
        <div class="form-group">
            <label>Parameters (JSON)</label>
            <textarea class="form-control" id="node-params" style="min-height:100px;font-family:monospace;font-size:12px">${esc(JSON.stringify(node.parameters, null, 2))}</textarea>
        </div>
        <div class="form-group">
            <label>Next Action (Success)</label>
            <select class="form-control" id="node-next">
                <option value="">— None —</option>
                ${nodeOptions}
            </select>
        </div>
        <div class="form-group">
            <label>Error Action</label>
            <select class="form-control" id="node-error">
                <option value="">— None —</option>
                ${nodeOptions}
            </select>
        </div>
        <div style="display:flex;gap:8px;margin-top:16px">
            <button class="btn btn-primary btn-sm" onclick="applyNodeProps('${node.id}')">Apply</button>
            <button class="btn btn-danger btn-sm" onclick="if(confirm('Delete this action?')) { flowEditor.deleteNode('${node.id}'); }">Delete</button>
        </div>`;

    const nextSel = document.getElementById('node-next');
    const errorSel = document.getElementById('node-error');
    if (node.transitions.NextAction) nextSel.value = node.transitions.NextAction;
    const firstError = (node.transitions.Errors || [])[0];
    if (firstError?.NextAction) errorSel.value = firstError.NextAction;
}

function applyNodeProps(nodeId) {
    if (!flowEditor) return;
    let params;
    try {
        params = JSON.parse(document.getElementById('node-params').value);
    } catch {
        toast('Invalid JSON in parameters', 'error');
        return;
    }
    const nextAction = document.getElementById('node-next').value || null;
    const errorAction = document.getElementById('node-error').value || null;

    const transitions = {};
    if (nextAction) transitions.NextAction = nextAction;
    if (errorAction) transitions.Errors = [{ NextAction: errorAction, ErrorType: 'NoMatchingError' }];

    const node = flowEditor.nodes.get(nodeId);
    if (node?.transitions?.Conditions) transitions.Conditions = node.transitions.Conditions;

    flowEditor.updateNodeFromPanel(nodeId, params, transitions);
    toast('Node updated', 'success');
}

async function saveFlowContent(flowId) {
    try {
        const raw = document.getElementById('flow-content-editor').value;
        let content;
        try { content = JSON.parse(raw); } catch { content = raw; }
        await API.put(`/api/flows/${flowId}/content`, { content });
        toast('Flow content updated successfully', 'success');
    } catch (e) {
        toast(`Error: ${e.message}`, 'error');
    }
}

async function saveFlowName(flowId) {
    try {
        const name = document.getElementById('flow-name').value;
        const description = document.getElementById('flow-desc').value || null;
        await API.put(`/api/flows/${flowId}/name`, { name, description });
        toast('Flow name updated successfully', 'success');
    } catch (e) {
        toast(`Error: ${e.message}`, 'error');
    }
}

// --- Queues ---
async function loadQueues() {
    const data = await API.get('/api/queues');
    const area = document.getElementById('content-area');
    if (!data.length) { area.innerHTML = showEmpty('No queues found'); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search queues..." id="search-queues"></div>
        <div class="resource-list" id="queues-list">
            ${data.map(q => `
                <div class="resource-item" onclick="viewQueue('${q.Id}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(q.Name)}</div>
                        <div class="resource-meta">${q.QueueType || ''} &middot; ${q.Id}</div>
                    </div>
                    <span class="badge ${q.QueueType === 'STANDARD' ? 'badge-success' : 'badge-warning'}">${q.QueueType || 'QUEUE'}</span>
                </div>`).join('')}
        </div>`;
    setupSearch('search-queues', 'queues-list');
}

async function viewQueue(queueId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const q = await API.get(`/api/queues/${queueId}`);
        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="loadSection('queues')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(q.Name)}</h2>
            </div>
            <div class="detail-grid">
                <div class="detail-field"><div class="field-label">ID</div><div class="field-value">${q.QueueId || queueId}</div></div>
                <div class="detail-field"><div class="field-label">ARN</div><div class="field-value">${esc(q.QueueArn || '')}</div></div>
                <div class="detail-field"><div class="field-label">Status</div><div class="field-value">${q.Status || '—'}</div></div>
                <div class="detail-field"><div class="field-label">Max Contacts</div><div class="field-value">${q.MaxContacts ?? '—'}</div></div>
                <div class="detail-field"><div class="field-label">Hours of Operation</div><div class="field-value">${q.HoursOfOperationId || '—'}</div></div>
                <div class="detail-field"><div class="field-label">Description</div><div class="field-value">${esc(q.Description || '—')}</div></div>
            </div>
            <div class="card" style="margin-bottom:16px">
                <div class="card-header"><h3>Update Queue</h3></div>
                <div class="form-group">
                    <label>Name</label>
                    <input class="form-control" id="q-name" value="${esc(q.Name || '')}">
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <input class="form-control" id="q-desc" value="${esc(q.Description || '')}">
                </div>
                <button class="btn btn-primary" onclick="saveQueueName('${queueId}')">Update Name</button>
            </div>
            <div class="card" style="margin-bottom:16px">
                <div class="card-header"><h3>Max Contacts</h3></div>
                <div class="form-group">
                    <label>Max Contacts (0 = unlimited)</label>
                    <input class="form-control" type="number" id="q-max" value="${q.MaxContacts ?? 0}">
                </div>
                <button class="btn btn-primary" onclick="saveQueueMaxContacts('${queueId}')">Update</button>
            </div>
            <div class="card">
                <div class="card-header"><h3>Queue Status</h3></div>
                <div class="form-group">
                    <label>Status</label>
                    <select class="form-control" id="q-status">
                        <option value="ENABLED" ${q.Status === 'ENABLED' ? 'selected' : ''}>ENABLED</option>
                        <option value="DISABLED" ${q.Status === 'DISABLED' ? 'selected' : ''}>DISABLED</option>
                    </select>
                </div>
                <button class="btn btn-primary" onclick="saveQueueStatus('${queueId}')">Update Status</button>
            </div>`;
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

async function saveQueueName(id) {
    try {
        await API.put(`/api/queues/${id}/name`, { name: document.getElementById('q-name').value, description: document.getElementById('q-desc').value || null });
        toast('Queue name updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

async function saveQueueMaxContacts(id) {
    try {
        await API.put(`/api/queues/${id}/max-contacts`, { max_contacts: parseInt(document.getElementById('q-max').value) });
        toast('Max contacts updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

async function saveQueueStatus(id) {
    try {
        await API.put(`/api/queues/${id}/status`, { status: document.getElementById('q-status').value });
        toast('Queue status updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Routing Profiles ---
async function loadRoutingProfiles() {
    const data = await API.get('/api/routing-profiles');
    const area = document.getElementById('content-area');
    if (!data.length) { area.innerHTML = showEmpty('No routing profiles found'); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search routing profiles..." id="search-rp"></div>
        <div class="resource-list" id="rp-list">
            ${data.map(r => `
                <div class="resource-item" onclick="viewRoutingProfile('${r.Id}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(r.Name)}</div>
                        <div class="resource-meta">${r.Id}</div>
                    </div>
                </div>`).join('')}
        </div>`;
    setupSearch('search-rp', 'rp-list');
}

async function viewRoutingProfile(profileId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const [rp, queues] = await Promise.all([
            API.get(`/api/routing-profiles/${profileId}`),
            API.get(`/api/routing-profiles/${profileId}/queues`),
        ]);
        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="loadSection('routing')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(rp.Name)}</h2>
            </div>
            <div class="detail-grid">
                <div class="detail-field"><div class="field-label">ID</div><div class="field-value">${rp.RoutingProfileId || profileId}</div></div>
                <div class="detail-field"><div class="field-label">ARN</div><div class="field-value">${esc(rp.RoutingProfileArn || '')}</div></div>
                <div class="detail-field"><div class="field-label">Default Outbound Queue</div><div class="field-value">${rp.DefaultOutboundQueueId || '—'}</div></div>
                <div class="detail-field"><div class="field-label">Description</div><div class="field-value">${esc(rp.Description || '—')}</div></div>
            </div>
            <div class="card" style="margin-bottom:16px">
                <div class="card-header"><h3>Media Concurrency</h3></div>
                ${(rp.MediaConcurrencies || []).map(mc => `
                    <div class="detail-field" style="margin-bottom:8px">
                        <div class="field-label">${mc.Channel}</div>
                        <div class="field-value">Concurrency: ${mc.Concurrency}</div>
                    </div>`).join('') || '<p style="color:var(--text-muted)">No concurrency config</p>'}
            </div>
            <div class="card" style="margin-bottom:16px">
                <div class="card-header"><h3>Associated Queues (${queues.length})</h3></div>
                <div class="resource-list">
                    ${queues.map(q => `
                        <div class="resource-item" style="cursor:default">
                            <div class="resource-info">
                                <div class="resource-name">${esc(q.QueueName || q.QueueId)}</div>
                                <div class="resource-meta">Channel: ${q.Channel} &middot; Priority: ${q.Priority} &middot; Delay: ${q.Delay}s</div>
                            </div>
                        </div>`).join('') || '<p style="color:var(--text-muted);padding:12px">No associated queues</p>'}
                </div>
            </div>
            <div class="card">
                <div class="card-header"><h3>Update Name</h3></div>
                <div class="form-group"><label>Name</label><input class="form-control" id="rp-name" value="${esc(rp.Name || '')}"></div>
                <div class="form-group"><label>Description</label><input class="form-control" id="rp-desc" value="${esc(rp.Description || '')}"></div>
                <button class="btn btn-primary" onclick="saveRPName('${profileId}')">Update</button>
            </div>`;
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

async function saveRPName(id) {
    try {
        await API.put(`/api/routing-profiles/${id}/name`, { name: document.getElementById('rp-name').value, description: document.getElementById('rp-desc').value || null });
        toast('Routing profile updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Hours of Operation ---
async function loadHours() {
    const data = await API.get('/api/hours');
    const area = document.getElementById('content-area');
    if (!data.length) { area.innerHTML = showEmpty('No hours of operation found'); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search..." id="search-hours"></div>
        <div class="resource-list" id="hours-list">
            ${data.map(h => `
                <div class="resource-item" onclick="viewHours('${h.Id}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(h.Name)}</div>
                        <div class="resource-meta">${h.Id}</div>
                    </div>
                </div>`).join('')}
        </div>`;
    setupSearch('search-hours', 'hours-list');
}

async function viewHours(hoursId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const h = await API.get(`/api/hours/${hoursId}`);
        const configStr = h.Config ? JSON.stringify(h.Config, null, 2) : '[]';
        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="loadSection('hours')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(h.Name)}</h2>
            </div>
            <div class="detail-grid">
                <div class="detail-field"><div class="field-label">ID</div><div class="field-value">${h.HoursOfOperationId || hoursId}</div></div>
                <div class="detail-field"><div class="field-label">Time Zone</div><div class="field-value">${h.TimeZone || '—'}</div></div>
                <div class="detail-field"><div class="field-label">Description</div><div class="field-value">${esc(h.Description || '—')}</div></div>
            </div>
            <div class="card">
                <div class="card-header"><h3>Edit Hours</h3></div>
                <div class="form-group"><label>Name</label><input class="form-control" id="h-name" value="${esc(h.Name || '')}"></div>
                <div class="form-group"><label>Description</label><input class="form-control" id="h-desc" value="${esc(h.Description || '')}"></div>
                <div class="form-group"><label>Time Zone</label><input class="form-control" id="h-tz" value="${esc(h.TimeZone || '')}"></div>
                <div class="form-group"><label>Config (JSON)</label><textarea class="form-control json-editor" id="h-config">${esc(configStr)}</textarea></div>
                <button class="btn btn-primary" onclick="saveHours('${hoursId}')">Save Changes</button>
            </div>`;
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

async function saveHours(id) {
    try {
        const name = document.getElementById('h-name').value || null;
        const description = document.getElementById('h-desc').value || null;
        const timezone = document.getElementById('h-tz').value || null;
        let config = null;
        const raw = document.getElementById('h-config').value.trim();
        if (raw) { try { config = JSON.parse(raw); } catch { toast('Invalid JSON in config', 'error'); return; } }
        await API.put(`/api/hours/${id}`, { name, description, timezone, config });
        toast('Hours of operation updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Prompts ---
async function loadPrompts() {
    const data = await API.get('/api/prompts');
    const area = document.getElementById('content-area');
    if (!data.length) { area.innerHTML = showEmpty('No prompts found'); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search prompts..." id="search-prompts"></div>
        <div class="resource-list" id="prompts-list">
            ${data.map(p => `
                <div class="resource-item" onclick="viewPrompt('${p.Id}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(p.Name)}</div>
                        <div class="resource-meta">${p.Id}</div>
                    </div>
                </div>`).join('')}
        </div>`;
    setupSearch('search-prompts', 'prompts-list');
}

async function viewPrompt(promptId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const p = await API.get(`/api/prompts/${promptId}`);
        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="loadSection('prompts')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(p.Name)}</h2>
            </div>
            <div class="detail-grid">
                <div class="detail-field"><div class="field-label">ID</div><div class="field-value">${p.PromptId || promptId}</div></div>
                <div class="detail-field"><div class="field-label">ARN</div><div class="field-value">${esc(p.PromptARN || '')}</div></div>
                <div class="detail-field"><div class="field-label">Description</div><div class="field-value">${esc(p.Description || '—')}</div></div>
            </div>
            <div class="card">
                <div class="card-header"><h3>Update Prompt</h3></div>
                <div class="form-group"><label>Name</label><input class="form-control" id="p-name" value="${esc(p.Name || '')}"></div>
                <div class="form-group"><label>Description</label><input class="form-control" id="p-desc" value="${esc(p.Description || '')}"></div>
                <div class="form-group"><label>S3 URI</label><input class="form-control" id="p-s3" value="${esc(p.S3Uri || '')}"></div>
                <button class="btn btn-primary" onclick="savePrompt('${promptId}')">Save</button>
            </div>`;
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

async function savePrompt(id) {
    try {
        await API.put(`/api/prompts/${id}`, {
            name: document.getElementById('p-name').value || null,
            description: document.getElementById('p-desc').value || null,
            s3_uri: document.getElementById('p-s3').value || null,
        });
        toast('Prompt updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Users ---
async function loadUsers() {
    const data = await API.get('/api/users');
    const area = document.getElementById('content-area');
    if (!data.length) { area.innerHTML = showEmpty('No users found'); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search users..." id="search-users"></div>
        <div class="resource-list" id="users-list">
            ${data.map(u => `
                <div class="resource-item" onclick="viewUser('${u.Id}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(u.Username)}</div>
                        <div class="resource-meta">${u.Id}</div>
                    </div>
                </div>`).join('')}
        </div>`;
    setupSearch('search-users', 'users-list');
}

async function viewUser(userId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const u = await API.get(`/api/users/${userId}`);
        const identity = u.IdentityInfo || {};
        const phone = u.PhoneConfig || {};
        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="loadSection('users')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(u.Username)}</h2>
            </div>
            <div class="detail-grid">
                <div class="detail-field"><div class="field-label">ID</div><div class="field-value">${u.Id || userId}</div></div>
                <div class="detail-field"><div class="field-label">ARN</div><div class="field-value">${esc(u.Arn || '')}</div></div>
                <div class="detail-field"><div class="field-label">Routing Profile</div><div class="field-value">${u.RoutingProfileId || '—'}</div></div>
                <div class="detail-field"><div class="field-label">Directory User ID</div><div class="field-value">${u.DirectoryUserId || '—'}</div></div>
            </div>

            <div class="tabs">
                <button class="tab active" onclick="showUserTab(this, 'tab-identity')">Identity</button>
                <button class="tab" onclick="showUserTab(this, 'tab-phone')">Phone Config</button>
                <button class="tab" onclick="showUserTab(this, 'tab-routing')">Routing</button>
            </div>

            <div id="tab-identity" class="card">
                <div class="form-group"><label>First Name</label><input class="form-control" id="u-first" value="${esc(identity.FirstName || '')}"></div>
                <div class="form-group"><label>Last Name</label><input class="form-control" id="u-last" value="${esc(identity.LastName || '')}"></div>
                <div class="form-group"><label>Email</label><input class="form-control" id="u-email" value="${esc(identity.Email || '')}"></div>
                <button class="btn btn-primary" onclick="saveUserIdentity('${userId}')">Save Identity</button>
            </div>
            <div id="tab-phone" class="card" style="display:none">
                <div class="form-group"><label>Phone Type</label>
                    <select class="form-control" id="u-phone-type">
                        <option value="SOFT_PHONE" ${phone.PhoneType === 'SOFT_PHONE' ? 'selected' : ''}>Soft Phone</option>
                        <option value="DESK_PHONE" ${phone.PhoneType === 'DESK_PHONE' ? 'selected' : ''}>Desk Phone</option>
                    </select>
                </div>
                <div class="form-group"><label>Auto Accept</label>
                    <select class="form-control" id="u-auto-accept">
                        <option value="true" ${phone.AutoAccept ? 'selected' : ''}>Yes</option>
                        <option value="false" ${!phone.AutoAccept ? 'selected' : ''}>No</option>
                    </select>
                </div>
                <div class="form-group"><label>After Contact Work Time Limit (seconds)</label><input class="form-control" type="number" id="u-acw" value="${phone.AfterContactWorkTimeLimit || 0}"></div>
                <button class="btn btn-primary" onclick="saveUserPhone('${userId}')">Save Phone Config</button>
            </div>
            <div id="tab-routing" class="card" style="display:none">
                <div class="form-group"><label>Routing Profile ID</label><input class="form-control" id="u-rp" value="${u.RoutingProfileId || ''}"></div>
                <button class="btn btn-primary" onclick="saveUserRouting('${userId}')">Update Routing Profile</button>
            </div>`;
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

function showUserTab(el, tabId) {
    el.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    ['tab-identity', 'tab-phone', 'tab-routing'].forEach(id => {
        document.getElementById(id).style.display = id === tabId ? '' : 'none';
    });
}

async function saveUserIdentity(id) {
    try {
        await API.put(`/api/users/${id}/identity`, {
            first_name: document.getElementById('u-first').value || null,
            last_name: document.getElementById('u-last').value || null,
            email: document.getElementById('u-email').value || null,
        });
        toast('User identity updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

async function saveUserPhone(id) {
    try {
        await API.put(`/api/users/${id}/phone-config`, {
            phone_type: document.getElementById('u-phone-type').value,
            auto_accept: document.getElementById('u-auto-accept').value === 'true',
            after_contact_work_time_limit: parseInt(document.getElementById('u-acw').value),
        });
        toast('Phone config updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

async function saveUserRouting(id) {
    try {
        await API.put(`/api/users/${id}/routing-profile`, { routing_profile_id: document.getElementById('u-rp').value });
        toast('Routing profile updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Quick Connects ---
async function loadQuickConnects() {
    const data = await API.get('/api/quick-connects');
    const area = document.getElementById('content-area');
    if (!data.length) { area.innerHTML = showEmpty('No quick connects found'); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search quick connects..." id="search-qc"></div>
        <div class="resource-list" id="qc-list">
            ${data.map(qc => `
                <div class="resource-item" onclick="viewQuickConnect('${qc.Id}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(qc.Name)}</div>
                        <div class="resource-meta">${qc.QuickConnectType || ''} &middot; ${qc.Id}</div>
                    </div>
                    <span class="badge badge-accent">${qc.QuickConnectType || ''}</span>
                </div>`).join('')}
        </div>`;
    setupSearch('search-qc', 'qc-list');
}

async function viewQuickConnect(qcId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const qc = await API.get(`/api/quick-connects/${qcId}`);
        const configStr = qc.QuickConnectConfig ? JSON.stringify(qc.QuickConnectConfig, null, 2) : '{}';
        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="loadSection('quick-connects')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(qc.Name)}</h2>
            </div>
            <div class="detail-grid">
                <div class="detail-field"><div class="field-label">ID</div><div class="field-value">${qc.QuickConnectId || qcId}</div></div>
                <div class="detail-field"><div class="field-label">ARN</div><div class="field-value">${esc(qc.QuickConnectARN || '')}</div></div>
                <div class="detail-field"><div class="field-label">Type</div><div class="field-value">${qc.QuickConnectConfig?.QuickConnectType || '—'}</div></div>
                <div class="detail-field"><div class="field-label">Description</div><div class="field-value">${esc(qc.Description || '—')}</div></div>
            </div>
            <div class="card" style="margin-bottom:16px">
                <div class="card-header"><h3>Update Name</h3></div>
                <div class="form-group"><label>Name</label><input class="form-control" id="qc-name" value="${esc(qc.Name || '')}"></div>
                <div class="form-group"><label>Description</label><input class="form-control" id="qc-desc" value="${esc(qc.Description || '')}"></div>
                <button class="btn btn-primary" onclick="saveQCName('${qcId}')">Update Name</button>
            </div>
            <div class="card">
                <div class="card-header">
                    <h3>Quick Connect Config (JSON)</h3>
                    <button class="btn btn-primary btn-sm" onclick="saveQCConfig('${qcId}')">Save Config</button>
                </div>
                <textarea class="form-control json-editor" id="qc-config">${esc(configStr)}</textarea>
            </div>`;
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

async function saveQCName(id) {
    try {
        await API.put(`/api/quick-connects/${id}/name`, {
            name: document.getElementById('qc-name').value,
            description: document.getElementById('qc-desc').value || null,
        });
        toast('Quick connect name updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

async function saveQCConfig(id) {
    try {
        const raw = document.getElementById('qc-config').value;
        const config = JSON.parse(raw);
        await API.put(`/api/quick-connects/${id}/config`, { config });
        toast('Quick connect config updated', 'success');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Settings ---
function showSettings() {
    openModal('Instance Settings', `
        <div class="settings-section">
            <h3>Connection</h3>
            <div class="form-group"><label>Connect Instance ID</label><input class="form-control" id="set-instance-id" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"></div>
            <div class="form-group"><label>AWS Region</label>
                <select class="form-control" id="set-region">
                    <option value="us-east-1">US East (N. Virginia)</option>
                    <option value="us-west-2">US West (Oregon)</option>
                    <option value="eu-west-2">EU (London)</option>
                    <option value="eu-central-1">EU (Frankfurt)</option>
                    <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                    <option value="ap-southeast-2">Asia Pacific (Sydney)</option>
                    <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
                    <option value="ca-central-1">Canada (Central)</option>
                    <option value="af-south-1">Africa (Cape Town)</option>
                </select>
            </div>
        </div>
        <p style="font-size:12px;color:var(--text-muted)">You can also set these via environment variables: CONNECT_INSTANCE_ID, AWS_REGION, AWS_PROFILE</p>
    `, `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveSettings()">Save</button>`);

    API.get('/api/instance').then(info => {
        if (info.instance_id) document.getElementById('set-instance-id').value = info.instance_id;
        if (info.region) document.getElementById('set-region').value = info.region;
    }).catch(() => {});
}

async function saveSettings() {
    try {
        const instanceId = document.getElementById('set-instance-id').value.trim();
        const region = document.getElementById('set-region').value;
        if (!instanceId) { toast('Instance ID is required', 'error'); return; }
        await API.put('/api/instance', { instance_id: instanceId, region });
        toast('Settings saved', 'success');
        closeModal();
        updateInstanceBadge();
        loadSection(currentSection);
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Instance badge ---
async function updateInstanceBadge() {
    try {
        const info = await API.get('/api/instance');
        const badge = document.getElementById('instance-badge');
        const dot = badge.querySelector('.status-dot');
        const label = badge.querySelector('.instance-label');
        if (info.configured) {
            dot.classList.add('connected');
            label.textContent = info.instance_alias || info.instance_id?.substring(0, 12) + '...';
        } else {
            dot.classList.remove('connected');
            label.textContent = 'Not configured';
        }
    } catch {
        const badge = document.getElementById('instance-badge');
        badge.querySelector('.status-dot').classList.remove('connected');
        badge.querySelector('.instance-label').textContent = 'Not configured';
    }
}

// --- Search helper ---
function setupSearch(inputId, listId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('input', () => {
        const q = input.value.toLowerCase();
        const items = document.getElementById(listId)?.querySelectorAll('.resource-item') || [];
        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(q) ? '' : 'none';
        });
    });
}

// --- HTML escaping ---
function esc(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// --- Generic Resource List ---
async function loadGenericList(apiUrl, nameField, metaField) {
    const data = await API.get(apiUrl);
    const area = document.getElementById('content-area');
    const items = Array.isArray(data) ? data : [];
    if (!items.length) { area.innerHTML = showEmpty(`No ${titles[currentSection] || 'items'} found`); return; }
    area.innerHTML = `
        <div class="search-bar"><input type="text" placeholder="Search..." id="search-generic"></div>
        <div class="resource-list" id="generic-list">
            ${items.map(item => {
                const name = item[nameField] || item.Name || item.Id || item.Arn || JSON.stringify(item).substring(0, 60);
                const meta = item[metaField] || item.Id || '';
                return `<div class="resource-item" style="cursor:default">
                    <div class="resource-info">
                        <div class="resource-name">${esc(String(name))}</div>
                        <div class="resource-meta">${esc(String(meta))}</div>
                    </div>
                </div>`;
            }).join('')}
        </div>`;
    setupSearch('search-generic', 'generic-list');
}

// --- Lambda Functions ---
async function loadLambdaFunctions() {
    const data = await API.get('/api/lambda-functions');
    const area = document.getElementById('content-area');
    const items = Array.isArray(data) ? data : [];
    area.innerHTML = `
        <div style="display:flex;justify-content:space-between;margin-bottom:16px">
            <div class="search-bar" style="flex:1;margin-bottom:0;margin-right:12px"><input type="text" placeholder="Search..." id="search-lambda"></div>
            <button class="btn btn-primary btn-sm" onclick="showAssociateLambda()">Associate Lambda</button>
        </div>
        <div class="resource-list" id="lambda-list">
            ${items.length ? items.map(arn => `
                <div class="resource-item">
                    <div class="resource-info">
                        <div class="resource-name">${esc(String(arn).split(':').pop())}</div>
                        <div class="resource-meta">${esc(String(arn))}</div>
                    </div>
                    <button class="btn btn-danger btn-sm" onclick="disassociateLambda('${esc(String(arn))}')">Remove</button>
                </div>`).join('') : '<div class="empty-state"><p>No Lambda functions associated</p></div>'}
        </div>`;
    setupSearch('search-lambda', 'lambda-list');
}

function showAssociateLambda() {
    openModal('Associate Lambda Function',
        '<div class="form-group"><label>Lambda Function ARN</label><input class="form-control" id="lambda-arn" placeholder="arn:aws:lambda:..."></div>',
        '<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="doAssociateLambda()">Associate</button>'
    );
}

async function doAssociateLambda() {
    try {
        const arn = document.getElementById('lambda-arn').value.trim();
        if (!arn) { toast('ARN required', 'error'); return; }
        await API.post('/api/lambda-functions/associate', { function_arn: arn });
        toast('Lambda associated', 'success');
        closeModal();
        loadSection('lambda-functions');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

async function disassociateLambda(arn) {
    if (!confirm('Remove this Lambda association?')) return;
    try {
        await API.post('/api/lambda-functions/disassociate', { function_arn: arn });
        toast('Lambda disassociated', 'success');
        loadSection('lambda-functions');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- Data Tables ---
let dtEditorState = null;

async function loadDataTables() {
    const data = await API.get('/api/data-tables');
    const area = document.getElementById('content-area');
    const items = Array.isArray(data) ? data : [];
    area.innerHTML = `
        <div style="display:flex;justify-content:space-between;margin-bottom:16px">
            <div class="search-bar" style="flex:1;margin-bottom:0;margin-right:12px"><input type="text" placeholder="Search data tables..." id="search-dt"></div>
            <button class="btn btn-primary btn-sm" onclick="showCreateDataTable()">Create Table</button>
        </div>
        <div class="resource-list" id="dt-list">
            ${items.length ? items.map(t => `
                <div class="resource-item" onclick="viewDataTable('${esc(t.Id)}')">
                    <div class="resource-info">
                        <div class="resource-name">${esc(t.Name)}</div>
                        <div class="resource-meta">${t.Id}${t.LastModifiedTime ? ' &middot; Modified: ' + new Date(t.LastModifiedTime).toLocaleString() : ''}</div>
                    </div>
                    <div class="resource-actions">
                        <span class="badge badge-accent">Table</span>
                    </div>
                </div>`).join('') : showEmpty('No data tables found')}
        </div>`;
    setupSearch('search-dt', 'dt-list');
}

async function viewDataTable(tableId) {
    const area = document.getElementById('content-area');
    area.innerHTML = showLoading();
    try {
        const [table, values] = await Promise.all([
            API.get(`/api/data-tables/${tableId}`),
            API.get(`/api/data-tables/${tableId}/values`),
        ]);
        const valList = Array.isArray(values) ? values : [];
        const grouped = groupDataTableValues(valList);

        dtEditorState = { tableId, grouped, dirty: new Map(), rawValues: valList };

        area.innerHTML = `
            <div class="detail-header">
                <button class="back-btn" onclick="loadSection('data-tables')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>
                <h2>${esc(table.Name)}</h2>
                <span class="badge badge-accent">${table.Status || 'PUBLISHED'}</span>
                <div style="flex:1"></div>
                <button class="btn btn-danger btn-sm" onclick="deleteDataTable('${tableId}', '${esc(table.Name)}')">Delete Table</button>
            </div>
            <div class="detail-grid">
                <div class="detail-field"><div class="field-label">ID</div><div class="field-value">${table.Id}</div></div>
                <div class="detail-field"><div class="field-label">ARN</div><div class="field-value" style="font-size:11px;word-break:break-all">${esc(table.Arn || '')}</div></div>
                <div class="detail-field"><div class="field-label">Time Zone</div><div class="field-value">${esc(table.TimeZone || '—')}</div></div>
                <div class="detail-field"><div class="field-label">Lock Level</div><div class="field-value">${table.ValueLockLevel || '—'}</div></div>
                <div class="detail-field"><div class="field-label">Version</div><div class="field-value">${esc(table.Version || '—')}</div></div>
                <div class="detail-field"><div class="field-label">Description</div><div class="field-value">${esc(table.Description || '—')}</div></div>
                <div class="detail-field"><div class="field-label">Created</div><div class="field-value">${table.CreatedTime ? new Date(table.CreatedTime).toLocaleString() : '—'}</div></div>
                <div class="detail-field"><div class="field-label">Last Modified</div><div class="field-value">${table.LastModifiedTime ? new Date(table.LastModifiedTime).toLocaleString() : '—'}</div></div>
            </div>

            <div class="card" style="margin-top:16px">
                <div class="card-header">
                    <h3>Table Values <span id="dt-record-count">(${valList.length} values)</span></h3>
                    <div style="display:flex;gap:6px;align-items:center">
                        <span id="dt-dirty-badge" class="badge badge-warning" style="display:none">0 unsaved</span>
                        <button class="btn btn-outline btn-sm" onclick="dtDiscardChanges()">Discard</button>
                        <button class="btn btn-primary btn-sm" id="dt-save-btn" onclick="dtSaveChanges()" disabled>Save Changes</button>
                        <button class="btn btn-outline btn-sm" onclick="viewDataTableJson('${tableId}')">JSON</button>
                    </div>
                </div>
                <div id="dt-grid-container">${renderDataTableGrid(grouped)}</div>
            </div>`;
    } catch (e) {
        area.innerHTML = `<div class="empty-state"><p>Error: ${e.message}</p></div>`;
    }
}

function groupDataTableValues(values) {
    const records = new Map();
    for (const v of values) {
        const key = v.RecordId || 'default';
        if (!records.has(key)) records.set(key, { recordId: key, primaryValues: v.PrimaryValues || [], attributes: [] });
        records.get(key).attributes.push({
            attributeId: v.AttributeId,
            attributeName: v.AttributeName,
            value: v.Value,
            valueType: v.ValueType,
            lockVersion: v.LockVersion,
        });
    }
    return [...records.values()];
}

function renderDataTableGrid(grouped) {
    if (!grouped.length) return '<p style="padding:12px;color:var(--text-muted)">No values in this table</p>';

    const allAttrs = new Set();
    grouped.forEach(r => r.attributes.forEach(a => allAttrs.add(a.attributeName)));
    const attrs = [...allAttrs];

    if (!attrs.length) return '<p style="padding:12px;color:var(--text-muted)">No attributes defined</p>';

    const pkNames = grouped[0]?.primaryValues?.map(p => p.AttributeName) || [];
    const editableAttrs = attrs.filter(a => !pkNames.includes(a));

    let html = '<div style="overflow-x:auto"><table class="data-grid"><thead><tr>';
    html += '<th style="white-space:nowrap">Record ID</th>';
    pkNames.forEach(pk => { html += `<th style="white-space:nowrap;color:var(--accent)">${esc(pk)} (PK)</th>`; });
    editableAttrs.forEach(a => { html += `<th style="white-space:nowrap">${esc(a)}</th>`; });
    html += '</tr></thead><tbody>';

    grouped.forEach((rec, ri) => {
        html += '<tr>';
        html += `<td style="font-family:monospace;font-size:11px;max-width:120px;overflow:hidden;text-overflow:ellipsis" title="${esc(rec.recordId)}">${esc(rec.recordId.substring(0, 12))}...</td>`;
        pkNames.forEach(pk => {
            const pv = rec.primaryValues.find(p => p.AttributeName === pk);
            html += `<td class="dt-pk-cell"><strong>${esc(pv?.Value || '—')}</strong></td>`;
        });
        editableAttrs.forEach(a => {
            const attr = rec.attributes.find(x => x.attributeName === a);
            const val = attr?.value || '';
            const cellKey = `${ri}::${a}`;
            const dirtyVal = dtEditorState?.dirty.get(cellKey);
            const displayVal = dirtyVal !== undefined ? dirtyVal : val;
            const isDirty = dirtyVal !== undefined;
            html += `<td class="dt-editable-cell${isDirty ? ' dt-dirty' : ''}" data-row="${ri}" data-attr="${esc(a)}" onclick="dtStartEdit(this, ${ri}, '${esc(a)}')">${esc(displayVal) || '<span class="dt-empty-val">—</span>'}</td>`;
        });
        html += '</tr>';
    });

    html += '</tbody></table></div>';
    return html;
}

function dtStartEdit(td, rowIdx, attrName) {
    if (td.querySelector('input, textarea')) return;
    const state = dtEditorState;
    if (!state) return;

    const rec = state.grouped[rowIdx];
    if (!rec) return;
    const attr = rec.attributes.find(x => x.attributeName === attrName);
    const cellKey = `${rowIdx}::${attrName}`;
    const currentVal = state.dirty.has(cellKey) ? state.dirty.get(cellKey) : (attr?.value || '');

    const isLong = currentVal.length > 60 || currentVal.includes('\n');

    if (isLong) {
        const ta = document.createElement('textarea');
        ta.className = 'dt-cell-input dt-cell-textarea';
        ta.value = currentVal;
        td.textContent = '';
        td.appendChild(ta);
        ta.focus();
        ta.addEventListener('blur', () => dtFinishEdit(td, ta.value, rowIdx, attrName));
        ta.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { ta.blur(); }
        });
    } else {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'dt-cell-input';
        input.value = currentVal;
        td.textContent = '';
        td.appendChild(input);
        input.focus();
        input.select();
        input.addEventListener('blur', () => dtFinishEdit(td, input.value, rowIdx, attrName));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') input.blur();
            if (e.key === 'Escape') { input.value = currentVal; input.blur(); }
            if (e.key === 'Tab') {
                e.preventDefault();
                input.blur();
                const next = e.shiftKey ? td.previousElementSibling : td.nextElementSibling;
                if (next?.classList.contains('dt-editable-cell')) next.click();
            }
        });
    }
}

function dtFinishEdit(td, newVal, rowIdx, attrName) {
    const state = dtEditorState;
    if (!state) return;

    const rec = state.grouped[rowIdx];
    const attr = rec?.attributes.find(x => x.attributeName === attrName);
    const origVal = attr?.value || '';
    const cellKey = `${rowIdx}::${attrName}`;

    if (newVal !== origVal) {
        state.dirty.set(cellKey, newVal);
        td.classList.add('dt-dirty');
    } else {
        state.dirty.delete(cellKey);
        td.classList.remove('dt-dirty');
    }

    td.innerHTML = esc(newVal) || '<span class="dt-empty-val">—</span>';
    dtUpdateDirtyUI();
}

function dtUpdateDirtyUI() {
    const state = dtEditorState;
    if (!state) return;
    const count = state.dirty.size;
    const badge = document.getElementById('dt-dirty-badge');
    const btn = document.getElementById('dt-save-btn');
    if (badge) {
        badge.style.display = count > 0 ? '' : 'none';
        badge.textContent = `${count} unsaved`;
    }
    if (btn) btn.disabled = count === 0;
}

function dtDiscardChanges() {
    const state = dtEditorState;
    if (!state) return;
    if (state.dirty.size && !confirm('Discard all unsaved changes?')) return;
    state.dirty.clear();
    const container = document.getElementById('dt-grid-container');
    if (container) container.innerHTML = renderDataTableGrid(state.grouped);
    dtUpdateDirtyUI();
    toast('Changes discarded', 'info');
}

function dtCleanLockVersion(lv) {
    if (!lv || typeof lv !== 'object') return null;
    const cleaned = {};
    let hasKey = false;
    for (const [k, v] of Object.entries(lv)) {
        if (v == null) continue;
        cleaned[k] = String(v);
        hasKey = true;
    }
    return hasKey ? cleaned : null;
}

async function dtSaveChanges() {
    const state = dtEditorState;
    if (!state || !state.dirty.size) return;

    const valuesToUpdate = [];
    for (const [cellKey, newVal] of state.dirty.entries()) {
        const [rowStr, attrName] = cellKey.split('::');
        const rowIdx = parseInt(rowStr);
        const rec = state.grouped[rowIdx];
        if (!rec) continue;
        const attr = rec.attributes.find(x => x.attributeName === attrName);
        if (!attr) continue;

        const entry = {
            AttributeName: attrName,
            Value: newVal,
        };
        if (rec.primaryValues?.length) {
            entry.PrimaryValues = rec.primaryValues.map(pv => ({
                AttributeName: pv.AttributeName,
                Value: pv.Value,
            }));
        }
        const cleanLv = dtCleanLockVersion(attr.lockVersion);
        if (cleanLv) entry.LockVersion = cleanLv;
        valuesToUpdate.push(entry);
    }

    if (!valuesToUpdate.length) return;

    const btn = document.getElementById('dt-save-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }

    try {
        const result = await API.put(`/api/data-tables/${state.tableId}/values`, { values: valuesToUpdate });
        const failCount = result.failed?.length || 0;
        const okCount = result.successful?.length || 0;

        if (failCount > 0) {
            const failMsgs = result.failed.map(f => `${f.AttributeName || 'unknown'}: ${f.Message || 'unknown error'}`);
            console.error('Failed updates:', result.failed);
            openModal('Update Failures', `
                <p style="margin-bottom:12px">${okCount} value${okCount !== 1 ? 's' : ''} saved, <strong>${failCount} failed</strong>:</p>
                <div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius);padding:12px;max-height:300px;overflow-y:auto">
                    ${failMsgs.map(m => `<div style="font-size:13px;padding:6px 0;border-bottom:1px solid var(--border);font-family:monospace">${esc(m)}</div>`).join('')}
                </div>
            `, '<button class="btn btn-outline" onclick="closeModal()">Close</button>');
        } else {
            toast(`${okCount} value${okCount !== 1 ? 's' : ''} saved successfully`, 'success');
        }

        viewDataTable(state.tableId);
    } catch (e) {
        toast(`Save error: ${e.message}`, 'error');
        if (btn) { btn.disabled = false; btn.textContent = 'Save Changes'; }
    }
}

async function viewDataTableJson(tableId) {
    try {
        const values = await API.get(`/api/data-tables/${tableId}/values`);
        openModal('Table Values (JSON)', `<textarea class="form-control json-editor" style="min-height:400px" readonly>${esc(JSON.stringify(values, null, 2))}</textarea>`, '<button class="btn btn-outline" onclick="closeModal()">Close</button>');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

function showCreateDataTable() {
    openModal('Create Data Table', `
        <div class="form-group"><label>Name</label><input class="form-control" id="dt-name" placeholder="My Data Table"></div>
        <div class="form-group"><label>Description (optional)</label><input class="form-control" id="dt-desc" placeholder="Description..."></div>
        <div class="form-group"><label>Time Zone</label><input class="form-control" id="dt-tz" value="US/Eastern" placeholder="US/Eastern"></div>
        <div class="form-group"><label>Value Lock Level</label>
            <select class="form-control" id="dt-lock">
                <option value="NONE">NONE</option>
                <option value="DATA_TABLE">DATA_TABLE</option>
                <option value="PRIMARY_VALUE">PRIMARY_VALUE</option>
                <option value="ATTRIBUTE">ATTRIBUTE</option>
                <option value="VALUE">VALUE</option>
            </select>
        </div>
    `,
    '<button class="btn btn-outline" onclick="closeModal()">Cancel</button>' +
    '<button class="btn btn-primary" onclick="doCreateDataTable()">Create</button>');
}

async function doCreateDataTable() {
    try {
        const name = document.getElementById('dt-name').value.trim();
        if (!name) { toast('Name is required', 'error'); return; }
        await API.post('/api/data-tables', {
            name,
            description: document.getElementById('dt-desc').value.trim() || null,
            time_zone: document.getElementById('dt-tz').value.trim() || 'US/Eastern',
            value_lock_level: document.getElementById('dt-lock').value,
        });
        toast('Data table created', 'success');
        closeModal();
        loadSection('data-tables');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

async function deleteDataTable(tableId, name) {
    if (!confirm(`Delete data table "${name}"? This removes all values and cannot be undone.`)) return;
    try {
        const res = await fetch(`/api/data-tables/${tableId}`, { method: 'DELETE' });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: 'Delete failed' }));
            throw new Error(err.detail);
        }
        toast('Data table deleted', 'success');
        loadSection('data-tables');
    } catch (e) { toast(`Error: ${e.message}`, 'error'); }
}

// --- CDK Export ---
async function exportFlowCdk(flowId, flowName) {
    try {
        toast('Generating CDK for flow...', 'info');
        const res = await fetch('/api/export/cdk/flow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ flow_id: flowId }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: 'Export failed' }));
            throw new Error(err.detail);
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (flowName || 'flow').replace(/\s+/g, '_').toLowerCase() + '_cdk.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast('CDK package downloaded', 'success');
    } catch (e) {
        toast(`Export error: ${e.message}`, 'error');
    }
}

function exportFullCdk() {
    openModal('Export CDK Project', `
        <p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">Select which resources to include in the CDK project. Choose individual types for a smaller, targeted change, or export everything.</p>
        <div class="form-group">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:10px">
                <input type="checkbox" id="cdk-select-all" checked onchange="toggleCdkAll(this.checked)"> <strong>Select All</strong>
            </label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-left:4px">
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="cdk-type" value="flows" checked> Contact Flows</label>
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="cdk-type" value="queues" checked> Queues</label>
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="cdk-type" value="hours" checked> Hours of Operation</label>
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="cdk-type" value="routing_profiles" checked> Routing Profiles</label>
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="cdk-type" value="quick_connects" checked> Quick Connects</label>
            </div>
        </div>
    `,
    '<button class="btn btn-outline" onclick="closeModal()">Cancel</button>' +
    '<button class="btn btn-primary" onclick="doSelectiveCdkExport()">Export CDK</button>'
    );
}

function toggleCdkAll(checked) {
    document.querySelectorAll('.cdk-type').forEach(cb => cb.checked = checked);
}

async function doSelectiveCdkExport() {
    const types = [...document.querySelectorAll('.cdk-type:checked')].map(cb => cb.value);
    if (!types.length) { toast('Select at least one resource type', 'error'); return; }

    closeModal();
    toast('Generating CDK project...', 'info');

    try {
        const isAll = types.length === 5;
        const url = isAll ? '/api/export/cdk' : '/api/export/cdk/selective';
        const opts = isAll ? {} : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resource_types: types }),
        };
        const res = await fetch(url, opts);
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: 'Export failed' }));
            throw new Error(err.detail);
        }
        const blob = await res.blob();
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = isAll ? 'connect-infra.zip' : 'connect-infra-selective.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast('CDK project downloaded', 'success');
    } catch (e) {
        toast(`Export error: ${e.message}`, 'error');
    }
}

// --- Init ---
updateInstanceBadge();
loadSection('dashboard');
