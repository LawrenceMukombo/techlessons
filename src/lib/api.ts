const TOKEN_KEY = 'ict_foundations_session_token';
const SNAP_PREFIX = 'digispark_api_snap:';

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      // Stored in sessionStorage (not localStorage) so shared-device sessions clear when browser tab/window closes
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export interface ApiEnvelope<T = Record<string, unknown>> {
  success: boolean;
  message: string;
  data: T;
  code?: string;
}

let onUnauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(fn: () => void): void {
  onUnauthorizedHandler = fn;
}

function saveGetSnapshot(path: string, envelope: ApiEnvelope<unknown>): void {
  try {
    const serialized = JSON.stringify(envelope);
    // Keep localStorage lean — skip huge payloads (> 1.5MB)
    if (serialized.length > 1_500_000) return;
    localStorage.setItem(SNAP_PREFIX + path, serialized);
    const basePath = path.split('?')[0];
    if (basePath !== path) {
      localStorage.setItem(SNAP_PREFIX + basePath, serialized);
    }
  } catch {
    // ignore storage quota errors
  }
}

function loadGetSnapshot<T>(path: string): ApiEnvelope<T> | null {
  try {
    const raw =
      localStorage.getItem(SNAP_PREFIX + path) ||
      localStorage.getItem(SNAP_PREFIX + path.split('?')[0]);
    if (!raw) return null;
    return JSON.parse(raw) as ApiEnvelope<T>;
  } catch {
    return null;
  }
}

export async function apiRequest<T = Record<string, unknown>>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const method = (options.method || 'GET').toUpperCase();
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(path, { ...options, headers });
  } catch (netErr) {
    // 100% Offline GET fallback: serve the last saved snapshot seamlessly
    if (method === 'GET') {
      const snap = loadGetSnapshot<T>(path);
      if (snap) return snap;
    }
    throw netErr;
  }

  if (res.status === 401 && onUnauthorizedHandler && !path.includes('/api/auth/login')) {
    setStoredToken(null);
    onUnauthorizedHandler();
  }

  const json = (await res.json().catch(() => ({
    success: false,
    message: 'Unexpected server response.',
    data: {},
  }))) as ApiEnvelope<T>;

  if (!res.ok) {
    // If Service Worker returned 503 OFFLINE_NO_CACHE on a GET, fall back to localStorage snapshot
    if (method === 'GET' && res.status === 503) {
      const snap = loadGetSnapshot<T>(path);
      if (snap) return snap;
    }
    const err = new Error(json.message || 'Request failed') as Error & { code?: string; status?: number };
    err.code = json.code;
    err.status = res.status;
    throw err;
  }

  if (method === 'GET' && json.success) {
    saveGetSnapshot(path, json);
  }
  return json;
}
