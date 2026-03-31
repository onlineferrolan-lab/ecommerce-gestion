function getApiUrl() { return window.__FERROLAN__?.API_URL || ''; }

export function isApiConfigured() {
  const url = getApiUrl();
  return url && url.length > 10 && url.startsWith('https://');
}

async function apiGet(action, params = {}) {
  const base = getApiUrl();
  if (!base) throw new Error('API no configurada');
  const url = new URL(base);
  url.searchParams.set('action', action);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

async function apiPost(action, payload = {}) {
  const base = getApiUrl();
  if (!base) throw new Error('API no configurada');
  const res = await fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ action, ...payload }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

export const api = {
  getAll: () => apiGet('getAll'),
  getColecciones: () => apiGet('getColecciones'),
  getProductos: () => apiGet('getProductos'),
  getBajas: () => apiGet('getBajas'),
  getOtrasTareas: () => apiGet('getOtrasTareas'),
  getIncidencias: () => apiGet('getIncidencias'),
  getLogMantenimiento: () => apiGet('getLogMantenimiento'),
  getTareasMaestras: () => apiGet('getTareasMaestras'),
  getChangelog: () => apiGet('getChangelog'),
  addColeccion: (data, usuario) => apiPost('addColeccion', { data: { ...data, usuario } }),
  addProducto: (data, usuario) => apiPost('addProducto', { data: { ...data, usuario } }),
  addProductosBulk: (items, usuario) => apiPost('addProductosBulk', { data: { items, usuario } }),
  addBaja: (data, usuario) => apiPost('addBaja', { data: { ...data, usuario } }),
  updateField: (sheet, fila, field, value, usuario) => apiPost('updateField', { sheet, fila, field, value, usuario }),
  bulkUpdateEstado: (sheet, filas, estado, usuario) => apiPost('bulkUpdateEstado', { sheet, filas, estado, usuario }),
};
