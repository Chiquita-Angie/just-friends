// Semua komunikasi frontend ke backend melalui helper ini.
// Local development uses Vite's /api proxy to Express (localhost:5000).
// Set VITE_API_URL to an absolute backend URL only when deploying separately.
const API_BASE = (
  import.meta.env.VITE_API_URL || '/api'
).replace(/\/+$/, '');
const TOKEN_KEY = 'justfriends_admin_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const saveToken = token => token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export async function api(path, options = {}) {
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
  const token = getToken();
  if (token && !headers.Authorization) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    // Pesan untuk pelanggan dibuat ramah; detail teknis hanya muncul saat development (npm run dev).
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error('Kamu sedang offline. Periksa koneksi internet lalu coba lagi.');
    }
    if (import.meta.env.DEV) {
      throw new Error(`Tidak dapat menghubungi backend di ${API_BASE}. Pastikan backend Express berjalan (npm run dev di folder backend).`);
    }
    throw new Error('Server Just Friends sedang tidak bisa dihubungi. Coba lagi beberapa saat lagi.');
  }
  let payload;
  try { payload = await response.json(); } catch { payload = {}; }
  if (!response.ok || payload.status === 'failed') {
    if (response.status === 401 && path !== '/admin/login') saveToken('');
    throw new Error(payload.message || `Request gagal (${response.status})`);
  }
  return payload.data ?? payload;
}

export const apiUrl = API_BASE;
