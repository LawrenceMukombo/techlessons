const TOKEN_KEY = 'ict_foundations_session_token';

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

export async function apiRequest<T = Record<string, unknown>>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, { ...options, headers });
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
    const err = new Error(json.message || 'Request failed') as Error & { code?: string; status?: number };
    err.code = json.code;
    err.status = res.status;
    throw err;
  }
  return json;
}
