/** Thin fetch wrapper around the FastAPI backend (VITE_API_URL). */
export const API_URL: string = (
  (import.meta.env.VITE_API_URL as string | undefined) || (import.meta.env.DEV ? 'http://localhost:8000' : '')
).replace(/\/+$/, '');

const TOKEN_KEY = 'codeon-admin-token';

export const tokenStore = {
  get: (): string | null => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t: string) => { try { sessionStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ } },
  clear: () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } },
};

/** Turn CMS-relative URLs ("/api/media/...") into absolute API URLs. */
export function resolveUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/api/')) return `${API_URL}${url}`;
  return url;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

interface Opts extends Omit<RequestInit, 'body'> {
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
}

export async function api<T = unknown>(path: string, opts: Opts = {}): Promise<T> {
  const { body, auth, timeoutMs = 45000, headers, ...rest } = opts;
  const h: Record<string, string> = { Accept: 'application/json', ...(headers as Record<string, string>) };
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) { h['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  if (auth) {
    const t = tokenStore.get();
    if (t) h.Authorization = `Bearer ${t}`;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}${path}`, { ...rest, headers: h, body: payload, signal: ctrl.signal });
    if (res.status === 204) return undefined as T;
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      let msg = `Request failed (${res.status})`;
      const d = data?.detail;
      if (typeof d === 'string') msg = d;
      else if (Array.isArray(d) && d[0]?.msg) msg = `${d[0].loc?.slice(-1)[0] ?? 'Field'}: ${d[0].msg}`;
      throw new ApiError(msg, res.status);
    }
    return data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if ((e as Error).name === 'AbortError') throw new ApiError('The server took too long to respond. Please try again.', 0);
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  } finally {
    clearTimeout(timer);
  }
}

/** Calls `onSlow` if a promise takes longer than `ms` (Render cold starts). */
export function withSlowNotice<T>(promise: Promise<T>, onSlow: () => void, ms = 2000): Promise<T> {
  const t = setTimeout(onSlow, ms);
  return promise.finally(() => clearTimeout(t));
}
