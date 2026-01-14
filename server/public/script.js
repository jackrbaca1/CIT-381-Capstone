// script.js - Pure JS Logic

const API_URL = 'http://localhost:3000/api';

// Load data on startup
document.addEventListener('DOMContentLoaded', () => {
    loadProjects();
    loadAssets();
    loadReport();
    loadClientOptions(); 
    loadProjectOptions(); 
    loadSoftwareOptions();
    loadFileOptions();
});

// --- NAVIGATION ---
function showSection(sectionId) {
    document.querySelectorAll('main section').forEach(el => el.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';
    document.querySelectorAll('header nav button').forEach(b => b.classList.remove('active'));
}

function toggleModal(modalId) {
    const el = document.getElementById(modalId);
    el.style.display = el.style.display === 'flex' ? 'none' : 'flex';
}

function toggleOther(select, inputId) {
    const input = document.getElementById(inputId);
    if (select.value === 'OTHER') {
        input.style.display = 'block';
        input.required = true;
        input.focus();
    } else {
        input.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

function showDesc(title, text) {
    document.getElementById('descTitle').innerText = title;
    document.getElementById('descText').innerText = text || "No description available.";
    toggleModal('descModal');
}

// --- PROJECTS ---

async function loadProjects() {
    const res = await fetch(`${API_URL}/projects`);
    const projects = await res.json();
    const tbody = document.querySelector('#projectTable tbody');
    tbody.innerHTML = '';

    projects.forEach(p => {
        const tr = document.createElement('tr');
        // Escape quotes for the onclick handler
        const safeDesc = (p.description || '').replace(/'/g, "\\'");
        const safeName = (p.project_name).replace(/'/g, "\\'");
        const pJson = JSON.stringify(p).replace(/'/g, "&#39;"); // Safe for passing to edit func

        tr.innerHTML = `
            <td>
                <strong style="cursor:pointer; color:#7aa2f7; text-decoration:underline;" 
                        onclick="showDesc('${safeName}', '${safeDesc}')">
                    ${p.project_name}
                </strong>
            </td>
            <td>${p.client_name || 'Unknown'}</td>
            <td>${p.target_software}</td>
            <td>${new Date(p.start_date).toLocaleDateString()}</td>
            <td>${p.is_complete ? '<span style="color:#9ece6a">Completed</span>' : 'In Progress'}</td>
            <td>
                <button class="btn-primary" style="background:#7aa2f7; color:#1a1b26;" onclick='openEditProject(${pJson})'>✎</button>
                ${!p.is_complete 
                    ? `<button class="btn-success" onclick="markComplete(${p.project_id})">✓</button>` 
                    : `<button class="btn-danger" style="background:#e0af68" onclick="toggleStatus(${p.project_id}, false)">↺</button>`
                }
                <button class="btn-danger" onclick="deleteProject(${p.project_id})">🗑</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Open Modals
function openCreateProject() {
    document.getElementById('projectForm').reset();
    document.getElementById('p_id').value = '';
    document.getElementById('projectModalTitle').innerText = 'Create New Project';
    toggleModal('projectModal');
}

function openEditProject(p) {
    document.getElementById('p_id').value = p.project_id;
    document.getElementById('p_name').value = p.project_name;
    document.getElementById('p_desc').value = p.description || '';
    
    // Handle Client Select
    const clientSelect = document.getElementById('p_client');
    clientSelect.value = p.client_ref_id;
    toggleOther(clientSelect, 'p_client_other');

    // Handle Software Select
    const softSelect = document.getElementById('p_software_select');
    // Check if value exists in dropdown
    let exists = [...softSelect.options].some(o => o.value === p.target_software);
    if (!exists) {
        // Add temp option
        const opt = document.createElement('option');
        opt.value = p.target_software;
        opt.textContent = p.target_software;
        softSelect.add(opt, softSelect.options[1]); // Add at top
    }
    softSelect.value = p.target_software;
    toggleOther(softSelect, 'p_software_other');

    // Format date for input
    const date = new Date(p.start_date);
    document.getElementById('p_date').value = date.toISOString().split('T')[0];
    
    document.getElementById('projectModalTitle').innerText = 'Edit Project';
    toggleModal('projectModal');
}

// Submit Project (Create or Update)
document.getElementById('projectForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('p_id').value;
    
    // Handle Client (Create New if Other)
    let clientId = document.getElementById('p_client').value;
    if (clientId === 'OTHER') {
        const newClientName = document.getElementById('p_client_other').value;
        const res = await fetch(`${API_URL}/clients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ client_name: newClientName })
        });
        const newClient = await res.json();
        clientId = newClient.client_id;
    }

    // Handle Software
    let software = document.getElementById('p_software_select').value;
    if (software === 'OTHER') {
        software = document.getElementById('p_software_other').value;
    }

    const data = {
        project_name: document.getElementById('p_name').value,
        description: document.getElementById('p_desc').value,
        client_ref_id: clientId,
        target_software: software,
        start_date: document.getElementById('p_date').value
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/projects/${id}` : `${API_URL}/projects`;

    await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    toggleModal('projectModal');
    loadProjects();
    loadProjectOptions(); 
    loadClientOptions(); // Reload in case new client added
    loadSoftwareOptions(); // Reload in case new software added
});

// Delete Project
async function deleteProject(id) {
    if (!confirm('Delete this project?')) return;
    await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
    loadProjects();
}

// Advanced SQL: Stored Procedure Call
async function markComplete(id) {
    const res = await fetch(`${API_URL}/projects/${id}/complete`, { method: 'POST' });
    const result = await res.json();
    alert(result.message);
    loadProjects();
}

// Unmark Project
async function toggleStatus(id, status) {
    await fetch(`${API_URL}/projects/${id}/status`, { 
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_complete: status })
    });
    loadProjects();
}

// --- ASSETS ---

async function loadAssets() {
    const res = await fetch(`${API_URL}/assets`);
    const assets = await res.json();
    const tbody = document.querySelector('#assetTable tbody');
    tbody.innerHTML = '';

    assets.forEach(a => {
        const tr = document.createElement('tr');
        const aJson = JSON.stringify(a).replace(/'/g, "&#39;");
        const safeDesc = (a.description || '').replace(/'/g, "\\'");
        const safeName = (a.asset_name).replace(/'/g, "\\'");

        tr.innerHTML = `
            <td>
                <strong style="cursor:pointer; color:#7aa2f7; text-decoration:underline;" 
                        onclick="showDesc('${safeName}', '${safeDesc}')">
                    ${a.asset_name}
                </strong>
            </td>
            <td>${a.project_ref_id}</td>
            <td>${a.file_type}</td>
            <td>${a.poly_count}</td>
            <td>${a.is_texture ? 'Yes' : 'No'}</td>
            <td>
                <button class="btn-primary" style="background:#7aa2f7; color:#1a1b26;" onclick='openEditAsset(${aJson})'>✎</button>
                ${a.download_url ? `<a href="${a.download_url}" target="_blank" class="btn-success" style="text-decoration:none; padding:5px 10px;">⬇</a>` : ''}
                <button class="btn-danger" onclick="deleteAsset(${a.asset_id})">🗑</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Open Modals
function openCreateAsset() {
    document.getElementById('assetForm').reset();
    document.getElementById('a_id').value = '';
    document.getElementById('assetModalTitle').innerText = 'Add New Asset';
    toggleModal('assetModal');
}

function openEditAsset(a) {
    document.getElementById('a_id').value = a.asset_id;
    document.getElementById('a_name').value = a.asset_name;
    document.getElementById('a_desc').value = a.description || '';
    document.getElementById('a_url').value = a.download_url || '';
    document.getElementById('a_project_id').value = a.project_ref_id;
    
    // Handle File Type
    const typeSelect = document.getElementById('a_type');
    let exists = [...typeSelect.options].some(o => o.value === a.file_type);
    if (!exists) {
        const opt = document.createElement('option');
        opt.value = a.file_type;
        opt.textContent = a.file_type;
        typeSelect.add(opt, typeSelect.options[1]);
    }
    typeSelect.value = a.file_type;
    toggleOther(typeSelect, 'a_type_other');

    document.getElementById('a_poly').value = a.poly_count;
    document.getElementById('a_texture').checked = a.is_texture;
    
    document.getElementById('assetModalTitle').innerText = 'Edit Asset';
    toggleModal('assetModal');
}

// Submit Asset (Create or Update)
document.getElementById('assetForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('a_id').value;
    
    // Handle File Type
    let fType = document.getElementById('a_type').value;
    if (fType === 'OTHER') {
        fType = document.getElementById('a_type_other').value;
    }

    const data = {
        asset_name: document.getElementById('a_name').value,
        description: document.getElementById('a_desc').value,
        download_url: document.getElementById('a_url').value,
        project_ref_id: document.getElementById('a_project_id').value,
        file_type: fType,
        poly_count: document.getElementById('a_poly').value,
        is_texture: document.getElementById('a_texture').checked
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/assets/${id}` : `${API_URL}/assets`;

    await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    toggleModal('assetModal');
    loadAssets();
    loadFileOptions(); // Reload options
});

async function deleteAsset(id) {
    if (!confirm('Delete this asset?')) return;
    await fetch(`${API_URL}/assets/${id}`, { method: 'DELETE' });
    loadAssets();
}

// --- REPORTS (VIEW) ---

async function loadReport() {
    const res = await fetch(`${API_URL}/reports/summary`); // Calls the View endpoint
    const data = await res.json();
    const container = document.getElementById('reportGrid');
    container.innerHTML = '';

    data.forEach(item => {
        const card = document.createElement('div');
        card.className = 'report-card';
        card.innerHTML = `
            <h3>${item.project_name}</h3>
            <p><strong>Client:</strong> ${item.client_name}</p>
            <p><strong>Status:</strong> ${item.is_complete ? 'Done' : 'Active'}</p>
            <p><strong>Total Assets:</strong> ${item.total_assets}</p>
            <p><strong>Total Polys:</strong> ${item.total_polygons || 0}</p>
        `;
        container.appendChild(card);
    });
}

// --- UTILS ---
async function loadClientOptions() {
    const res = await fetch(`${API_URL}/clients`);
    const clients = await res.json();
    const select = document.getElementById('p_client');
    select.innerHTML = '<option value="">Select Client...</option>';
    clients.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.client_id;
        opt.textContent = c.client_name;
        select.appendChild(opt);
    });
    select.innerHTML += '<option value="OTHER">-- Other (Add New) --</option>';
}

async function loadSoftwareOptions() {
    const res = await fetch(`${API_URL}/options/software`);
    const software = await res.json();
    const select = document.getElementById('p_software_select');
    select.innerHTML = '<option value="">Select Software...</option>';
    software.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        select.appendChild(opt);
    });
    select.innerHTML += '<option value="OTHER">-- Other --</option>';
}

async function loadFileOptions() {
    const res = await fetch(`${API_URL}/options/filetypes`);
    const types = await res.json();
    const select = document.getElementById('a_type');
    select.innerHTML = '<option value="">Select Type...</option>';
    types.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        select.appendChild(opt);
    });
    // Ensure defaults exist if DB is empty
    ['FBX', 'OBJ', 'BLEND', 'PNG'].forEach(def => {
        if (!types.includes(def)) {
            const opt = document.createElement('option');
            opt.value = def;
            opt.textContent = def;
            select.appendChild(opt);
        }
    });
    select.innerHTML += '<option value="OTHER">-- Other --</option>';
}

async function loadProjectOptions() {
    const res = await fetch(`${API_URL}/projects`);
    const projects = await res.json();
    const select = document.getElementById('a_project_id');
    select.innerHTML = ''; // Clear existing
    projects.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.project_id;
        opt.textContent = p.project_name;
        select.appendChild(opt);
    });
}
