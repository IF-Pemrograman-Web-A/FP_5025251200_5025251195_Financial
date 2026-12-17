import { openDB } from 'idb';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export const getToken = () => localStorage.getItem('token');
export const setSession = (token, user) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); };
export const clearSession = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); };
export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

export class ApiError extends Error {
  constructor(message, status, errors = {}) { super(message); this.status = status; this.errors = errors; }
}

async function raw(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE}${path}`, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  return res;
}

export async function api(path, opts = {}) {
  const res = await raw(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && getToken()) { clearSession(); location.href = '/login'; }
    throw new ApiError(data.message || 'Terjadi kesalahan', res.status, data.errors);
  }
  return data;
}

export async function fetchReceiptUrl(id) {
  const res = await raw(`/transactions/${id}/receipt`);
  if (!res.ok) throw new ApiError('Struk tidak ditemukan', res.status);
  return URL.createObjectURL(await res.blob());
}

// ---------- Offline queue (IndexedDB) ----------
const dbp = () => openDB('dompetku', 1, { upgrade(db) { db.createObjectStore('queue', { keyPath: 'id', autoIncrement: true }); } });

export const queuedCount = async () => (await (await dbp()).count('queue'));

function toForm(fields, file) {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => v !== undefined && v !== null && fd.append(k, v));
  if (file) fd.append('receipt', file);
  return fd;
}

/** Simpan transaksi. Jika offline, masuk antrean IndexedDB dan disinkronkan nanti. */
export async function createTransaction(fields, file) {
  if (!navigator.onLine) {
    await (await dbp()).add('queue', { fields, file: file || null, createdAt: Date.now() });
    return { queued: true };
  }
  return api('/transactions', { method: 'POST', form: toForm(fields, file) });
}

export function updateTransaction(id, fields, file) {
  return api(`/transactions/${id}`, { method: 'POST', form: toForm({ ...fields, _method: 'PUT' }, file) });
}

/** Kirim semua antrean; kembalikan jumlah yang berhasil. */
export async function syncQueue() {
  if (!navigator.onLine || !getToken()) return 0;
  const db = await dbp();
  let done = 0;
  for (const item of await db.getAll('queue')) {
    try {
      await api('/transactions', { method: 'POST', form: toForm(item.fields, item.file) });
      await db.delete('queue', item.id); done++;
    } catch (e) {
      if (e instanceof ApiError && e.status >= 400 && e.status < 500) await db.delete('queue', item.id); // data tak valid, buang
      else break; // masih bermasalah jaringan, coba lagi nanti
    }
  }
  return done;
}
