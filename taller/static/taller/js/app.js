const API_BASE = '/api';

const state = {
    clientes: [],
    categorias: [],
    categoriasTabla: [],
    vehiculos: [],
    ordenes: [],
    currentResource: null,
    editingId: null,
};

const SECTION_TITLES = {
    clientes: 'Clientes',
    categorias: 'Categorías de servicio',
    vehiculos: 'Vehículos',
    ordenes: 'Órdenes de trabajo',
};

const ESTADOS = [
    { value: 'INGRESADA', label: 'Ingresada' },
    { value: 'EN_REPARACION', label: 'En reparación' },
    { value: 'FINALIZADA', label: 'Finalizada' },
];

const RESOURCES = {
    clientes: {
        singular: 'cliente',
        fields: [
            {
                name: 'rut', label: 'RUT', type: 'text', required: true, maxlength: 20,
                placeholder: '12345678-9', pattern: '\\d+-[\\dKk]',
                patternTitle: 'Formato: número con guion verificador (ej: 12345678-9)',
            },
            { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxlength: 100 },
            { name: 'correo', label: 'Correo', type: 'email', required: true, maxlength: 254 },
            { name: 'telefono', label: 'Teléfono', type: 'text', required: true, maxlength: 20 },
        ],
    },
    categorias: {
        singular: 'categoría',
        fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxlength: 100 },
            { name: 'descripcion', label: 'Descripción', type: 'textarea', required: true },
            { name: 'activa', label: 'Activa', type: 'checkbox', default: true },
        ],
    },
    vehiculos: {
        singular: 'vehículo',
        fields: [
            {
                name: 'patente', label: 'Patente', type: 'text', required: true, maxlength: 10,
                placeholder: 'ABCD12',
            },
            { name: 'marca', label: 'Marca', type: 'text', required: true, maxlength: 50 },
            { name: 'modelo', label: 'Modelo', type: 'text', required: true, maxlength: 50 },
            { name: 'anio', label: 'Año', type: 'number', required: true, min: 1960, max: 2027, parse: 'int' },
            {
                name: 'propietario', label: 'Propietario', type: 'select', required: true, numValue: true,
                options: () => state.clientes.map(c => ({ value: c.id, label: `${c.nombre} (${c.rut})` })),
            },
        ],
    },
    ordenes: {
        singular: 'orden',
        fields: [
            { name: 'folio', label: 'Folio', type: 'text', required: true, maxlength: 20 },
            {
                name: 'vehiculo', label: 'Vehículo', type: 'select', required: true, numValue: true,
                options: () => state.vehiculos.map(v => ({ value: v.id, label: `${v.patente} - ${v.marca} ${v.modelo}` })),
            },
            {
                name: 'categoria', label: 'Categoría', type: 'select', required: true, numValue: true,
                options: () => state.categorias.map(c => ({
                    value: c.id,
                    label: `${c.nombre}${c.activa ? '' : ' (inactiva)'}`,
                })),
            },
            { name: 'diagnostico', label: 'Diagnóstico', type: 'textarea', required: true },
            {
                name: 'costo_total', label: 'Costo total', type: 'number', required: true,
                min: 0.01, step: 0.01, placeholder: '0.00',
            },
            {
                name: 'estado', label: 'Estado', type: 'select', required: true,
                options: ESTADOS, default: 'INGRESADA',
            },
        ],
    },
};

function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function getCsrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function formatApiError(data, fallback) {
    if (!data) return fallback;
    if (typeof data === 'string') return data;
    if (Array.isArray(data)) return data.map(item => formatApiError(item, '')).filter(Boolean).join(' ');
    if (data.detail) return data.detail;
    if (typeof data === 'object') {
        return Object.entries(data)
            .map(([key, value]) => {
                const text = Array.isArray(value) ? value.join(' ') : formatApiError(value, '');
                return key === 'non_field_errors' ? text : `${key}: ${text}`;
            })
            .filter(Boolean)
            .join('\n');
    }
    return fallback;
}

async function apiRequest(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    if (options.body) headers['Content-Type'] = 'application/json';
    if (method !== 'GET' && method !== 'HEAD') headers['X-CSRFToken'] = getCsrfToken();

    const response = await fetch(API_BASE + path, { ...options, method, headers });
    if (response.status === 204) return null;

    let data = null;
    try {
        data = await response.json();
    } catch (error) {
        data = null;
    }

    if (!response.ok) {
        const message = formatApiError(data, `Error ${response.status}`);
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }
    return data;
}

function notify(type, message) {
    const container = document.getElementById('alerts');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.setAttribute('role', 'alert');
    alert.textContent = message;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close';
    close.setAttribute('data-dismiss', 'alert');
    close.setAttribute('aria-label', 'Cerrar');
    close.innerHTML = '<span aria-hidden="true">&times;</span>';
    alert.appendChild(close);
    container.appendChild(alert);
    window.setTimeout(() => {
        alert.classList.remove('show');
        window.setTimeout(() => alert.remove(), 200);
    }, 4000);
}

function actionButtons(resource, id) {
    return `<div class="btn-group btn-group-sm" role="group">
        <button type="button" class="btn btn-info btn-editar" data-resource="${resource}" data-id="${id}" title="Editar">
            <i class="fas fa-edit"></i>
        </button>
        <button type="button" class="btn btn-danger btn-eliminar" data-resource="${resource}" data-id="${id}" title="Eliminar">
            <i class="fas fa-trash"></i>
        </button>
    </div>`;
}

function renderTable(tableId, columns, rows, renderRow) {
    const table = document.getElementById(tableId);
    if (!rows.length) {
        table.innerHTML = `<thead><tr class="bg-light">
            ${columns.map(c => `<th>${escapeHtml(c)}</th>`).join('')}
        </tr></thead>
        <tbody><tr><td colspan="${columns.length}" class="text-center text-muted">Sin registros</td></tr></tbody>`;
        return;
    }
    table.innerHTML = `<thead><tr class="bg-light">
        ${columns.map(c => `<th>${escapeHtml(c)}</th>`).join('')}
    </tr></thead>
    <tbody>${rows.map(renderRow).join('')}</tbody>`;
}

function estadoBadge(estado) {
    const info = ESTADOS.find(e => e.value === estado);
    const label = info ? info.label : estado;
    const classes = {
        INGRESADA: 'badge-secondary',
        EN_REPARACION: 'badge-warning',
        FINALIZADA: 'badge-success',
    };
    return `<span class="badge ${classes[estado] || 'badge-secondary'}">${escapeHtml(label)}</span>`;
}

function formatMoney(value) {
    const number = Number(value);
    if (Number.isNaN(number)) return escapeHtml(value);
    return `$${number.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return escapeHtml(value);
    return escapeHtml(date.toLocaleString('es-CL'));
}

function renderClientes() {
    renderTable(
        'table-clientes',
        ['RUT', 'Nombre', 'Correo', 'Teléfono', 'Acciones'],
        state.clientes,
        c => `<tr>
            <td>${escapeHtml(c.rut)}</td>
            <td>${escapeHtml(c.nombre)}</td>
            <td>${escapeHtml(c.correo)}</td>
            <td>${escapeHtml(c.telefono)}</td>
            <td>${actionButtons('clientes', c.id)}</td>
        </tr>`
    );
}

function renderCategorias() {
    renderTable(
        'table-categorias',
        ['Nombre', 'Descripción', 'Activa', 'Acciones'],
        state.categoriasTabla,
        c => `<tr>
            <td>${escapeHtml(c.nombre)}</td>
            <td>${escapeHtml(c.descripcion)}</td>
            <td><span class="badge ${c.activa ? 'badge-success' : 'badge-secondary'}">${c.activa ? 'Sí' : 'No'}</span></td>
            <td>${actionButtons('categorias', c.id)}</td>
        </tr>`
    );
}

function renderVehiculos() {
    renderTable(
        'table-vehiculos',
        ['Patente', 'Marca', 'Modelo', 'Año', 'Propietario', 'Acciones'],
        state.vehiculos,
        v => `<tr>
            <td>${escapeHtml(v.patente)}</td>
            <td>${escapeHtml(v.marca)}</td>
            <td>${escapeHtml(v.modelo)}</td>
            <td>${escapeHtml(v.anio)}</td>
            <td>${escapeHtml(v.propietario_nombre)}</td>
            <td>${actionButtons('vehiculos', v.id)}</td>
        </tr>`
    );
}

function renderOrdenes() {
    renderTable(
        'table-ordenes',
        ['Folio', 'Vehículo', 'Categoría', 'Diagnóstico', 'Costo total', 'Estado', 'Fecha creación', 'Acciones'],
        state.ordenes,
        o => `<tr>
            <td>${escapeHtml(o.folio)}</td>
            <td>${escapeHtml(o.vehiculo_patente)}</td>
            <td>${escapeHtml(o.categoria_nombre)}</td>
            <td>${escapeHtml(o.diagnostico)}</td>
            <td>${formatMoney(o.costo_total)}</td>
            <td>${estadoBadge(o.estado)}</td>
            <td>${formatDate(o.fecha_creacion)}</td>
            <td>${actionButtons('ordenes', o.id)}</td>
        </tr>`
    );
}

function renderAll() {
    renderClientes();
    renderCategorias();
    renderVehiculos();
    renderOrdenes();
}

async function loadCategoriasTabla() {
    const filtro = document.getElementById('filtroCategorias').value;
    const query = filtro === '' ? '' : `?activa=${encodeURIComponent(filtro)}`;
    state.categoriasTabla = await apiRequest(`/categorias/${query}`);
}

async function loadAll() {
    const [clientes, categorias, vehiculos, ordenes] = await Promise.all([
        apiRequest('/clientes/'),
        apiRequest('/categorias/'),
        apiRequest('/vehiculos/'),
        apiRequest('/ordenes/'),
    ]);
    state.clientes = clientes;
    state.categorias = categorias;
    state.vehiculos = vehiculos;
    state.ordenes = ordenes;
    await loadCategoriasTabla();
    renderAll();
}

function openForm(resource, item) {
    state.currentResource = resource;
    state.editingId = item ? item.id : null;
    document.getElementById('modalError').classList.add('d-none');
    document.getElementById('modalError').textContent = '';
    document.getElementById('formModalTitle').textContent = item
        ? `Editar ${RESOURCES[resource].singular}`
        : `Nuevo ${RESOURCES[resource].singular}`;

    const fields = RESOURCES[resource].fields;
    document.getElementById('formFields').innerHTML = fields.map(f => {
        const id = `field-${f.name}`;
        let value = '';
        if (item && item[f.name] !== undefined && item[f.name] !== null) value = item[f.name];
        else if (f.default !== undefined) value = f.default;

        if (f.type === 'checkbox') {
            const checked = item ? Boolean(item[f.name]) : Boolean(f.default);
            return `<div class="form-group"><div class="custom-control custom-checkbox">
                <input type="checkbox" class="custom-control-input" id="${id}" name="${f.name}" ${checked ? 'checked' : ''}>
                <label class="custom-control-label" for="${id}">${escapeHtml(f.label)}</label>
            </div></div>`;
        }

        const common = `id="${id}" name="${f.name}" ${f.required ? 'required' : ''} ${f.placeholder ? `placeholder="${escapeHtml(f.placeholder)}"` : ''}`;
        let control;

        if (f.type === 'select') {
            const options = (typeof f.options === 'function' ? f.options() : f.options) || [];
            control = `<select class="form-control" ${common}>
                <option value="">-- Seleccione --</option>
                ${options.map(o => `<option value="${escapeHtml(String(o.value))}" ${value !== '' && String(value) === String(o.value) ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
            </select>`;
        } else if (f.type === 'textarea') {
            control = `<textarea class="form-control" rows="3" ${common} ${f.maxlength !== undefined ? `maxlength="${f.maxlength}"` : ''}>${escapeHtml(String(value))}</textarea>`;
        } else {
            const extra = [
                f.min !== undefined ? `min="${f.min}"` : '',
                f.max !== undefined ? `max="${f.max}"` : '',
                f.step !== undefined ? `step="${f.step}"` : '',
                f.maxlength !== undefined ? `maxlength="${f.maxlength}"` : '',
                f.pattern ? `pattern="${f.pattern}"` : '',
                f.patternTitle ? `title="${escapeHtml(f.patternTitle)}"` : '',
            ].filter(Boolean).join(' ');
            control = `<input type="${f.type}" class="form-control" ${common} ${extra} value="${escapeHtml(String(value))}">`;
        }

        return `<div class="form-group">
            <label for="${id}">${escapeHtml(f.label)}</label>
            ${control}
        </div>`;
    }).join('');

    $('#formModal').modal('show');
}

function collectPayload() {
    const form = document.getElementById('entityForm');
    const payload = {};
    for (const f of RESOURCES[state.currentResource].fields) {
        const input = form.elements[f.name];
        if (f.type === 'checkbox') {
            payload[f.name] = input.checked;
        } else if (f.type === 'select') {
            if (input.value === '') payload[f.name] = '';
            else payload[f.name] = f.numValue ? Number(input.value) : input.value;
        } else if (f.type === 'number') {
            if (input.value === '') payload[f.name] = '';
            else payload[f.name] = f.parse === 'int' ? parseInt(input.value, 10) : input.value;
        } else {
            payload[f.name] = input.value;
        }
    }
    return payload;
}

async function handleSubmit(event) {
    event.preventDefault();
    const resource = state.currentResource;
    const errorBox = document.getElementById('modalError');
    errorBox.classList.add('d-none');
    errorBox.textContent = '';

    const saveBtn = document.getElementById('saveBtn');
    saveBtn.disabled = true;

    try {
        const payload = collectPayload();
        if (state.editingId !== null) {
            await apiRequest(`/${resource}/${state.editingId}/`, {
                method: 'PUT',
                body: JSON.stringify(payload),
            });
        } else {
            await apiRequest(`/${resource}/`, {
                method: 'POST',
                body: JSON.stringify(payload),
            });
        }
        const wasEditing = state.editingId !== null;
        $('#formModal').modal('hide');
        notify('success', wasEditing ? 'Registro actualizado correctamente.' : 'Registro creado correctamente.');
        await loadAll();
    } catch (error) {
        errorBox.textContent = error.message;
        errorBox.classList.remove('d-none');
    } finally {
        saveBtn.disabled = false;
    }
}

async function handleDelete(resource, id) {
    if (!window.confirm('¿Está seguro de eliminar este registro?')) return;
    try {
        await apiRequest(`/${resource}/${id}/`, { method: 'DELETE' });
        notify('success', 'Registro eliminado correctamente.');
        await loadAll();
    } catch (error) {
        notify('danger', error.message);
    }
}

function findItem(resource, id) {
    const list = resource === 'categorias' ? state.categorias : state[resource];
    return list.find(item => item.id === id);
}

function showSection(name) {
    document.querySelectorAll('.section-view').forEach(section => {
        section.classList.toggle('d-none', section.id !== `section-${name}`);
    });
    document.querySelectorAll('.nav-section').forEach(link => {
        const item = link.closest('.nav-item');
        if (item) item.classList.toggle('active', link.dataset.section === name);
    });
    document.getElementById('pageTitle').textContent = SECTION_TITLES[name];
    document.body.classList.remove('sidebar-toggled');
    const sidebar = document.getElementById('accordionSidebar');
    if (sidebar) sidebar.classList.remove('toggled');
}

function bindEvents() {
    document.querySelectorAll('.nav-section').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            showSection(link.dataset.section);
        });
    });

    document.querySelectorAll('.btn-nuevo').forEach(button => {
        button.addEventListener('click', () => openForm(button.dataset.resource, null));
    });

    document.addEventListener('click', event => {
        const editBtn = event.target.closest('.btn-editar');
        if (editBtn) {
            const resource = editBtn.dataset.resource;
            const id = Number(editBtn.dataset.id);
            const item = findItem(resource, id);
            if (item) openForm(resource, item);
            return;
        }
        const deleteBtn = event.target.closest('.btn-eliminar');
        if (deleteBtn) {
            handleDelete(deleteBtn.dataset.resource, Number(deleteBtn.dataset.id));
        }
    });

    document.getElementById('entityForm').addEventListener('submit', handleSubmit);

    document.getElementById('filtroCategorias').addEventListener('change', async () => {
        try {
            await loadCategoriasTabla();
            renderCategorias();
        } catch (error) {
            notify('danger', error.message);
        }
    });

    $('#formModal').on('hidden.bs.modal', () => {
        document.getElementById('entityForm').reset();
        document.getElementById('modalError').classList.add('d-none');
    });
}

document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    loadAll().catch(error => notify('danger', error.message));
});
