/**
 * REST API Client
 * Wraps fetch() calls to the Express API server via the /api proxy.
 * Automatically injects the auth token and handles error responses.
 */

const BASE = "/api";

export function getToken(): string | null {
  return localStorage.getItem("astral_token");
}

export function setToken(token: string): void {
  localStorage.setItem("astral_token", token);
}

export function clearToken(): void {
  localStorage.removeItem("astral_token");
}

interface FetchOptions extends RequestInit {
  auth?: boolean;
}

async function request<T = any>(path: string, options: FetchOptions = {}): Promise<T> {
  const { auth = true, ...fetchOptions } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string> || {}),
  };

  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE}${path}`, {
    ...fetchOptions,
    headers,
  });

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => ({ error: "parse_error", message: "Invalid response" }));

  if (!response.ok) {
    const error: any = new Error(data.message || "Request failed");
    error.status = response.status;
    error.code = data.error;
    error.data = data;
    throw error;
  }

  return data as T;
}

export const api = {
  get: <T = any>(path: string, options?: FetchOptions) =>
    request<T>(path, { ...options, method: "GET" }),

  post: <T = any>(path: string, body?: any, options?: FetchOptions) =>
    request<T>(path, { ...options, method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined }),

  patch: <T = any>(path: string, body?: any, options?: FetchOptions) =>
    request<T>(path, { ...options, method: "PATCH", body: body !== undefined ? JSON.stringify(body) : undefined }),

  delete: <T = any>(path: string, options?: FetchOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
