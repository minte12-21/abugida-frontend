export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const KEY = 'abugida_token';
export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(t) {
    try {
      localStorage.setItem(KEY, t);
    } catch {}
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
  },
};

export class ApiError extends Error {
  constructor(code, status, data) {
    super(code);
    this.code = code;
    this.status = status;
    this.data = data;
  }
}

// busy counter -> global progress bar (only for non-quiet requests)
let busy = 0;
const busySubs = new Set();
function bump(n) {
  busy += n;
  busySubs.forEach((f) => f(busy));
}
export function subscribeBusy(f) {
  busySubs.add(f);
  f(busy);
  return () => busySubs.delete(f);
}

export async function api(path, { method = 'GET', body, form, quiet } = {}) {
  if (!quiet) bump(1);
  try {
    return await rawApi(path, { method, body, form });
  } finally {
    if (!quiet) bump(-1);
  }
}

async function rawApi(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const t = tokenStore.get();
  if (t) headers.Authorization = 'Bearer ' + t;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, { method, headers, body: payload, cache: 'no-store' });
  } catch {
    throw new ApiError('network', 0);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) throw new ApiError((data && data.error) || 'generic', res.status, data);
  return data;
}

export async function uploadFiles(files, folder) {
  const { shrinkImage } = await import('./image');
  const form = new FormData();
  for (const f of files) form.append('files', await shrinkImage(f));
  const r = await api(`/upload?folder=${folder}`, { method: 'POST', form });
  return r.urls;
}
