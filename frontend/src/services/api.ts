import { PaginationMeta } from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

class ApiClientError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return undefined as T;

  const json = await res.json();

  if (!res.ok) {
    const err = json?.error ?? { code: 'UNKNOWN', message: 'Unknown error' };
    throw new ApiClientError(err.code, err.message, err.details);
  }

  return json.data as T;
}

async function requestPaginated<T>(path: string): Promise<{ data: T[]; meta: PaginationMeta }> {
  const res = await fetch(`${BASE_URL}${path}`, { credentials: 'include' });
  const json = await res.json();
  if (!res.ok) {
    const err = json?.error ?? { code: 'UNKNOWN', message: 'Unknown error' };
    throw new ApiClientError(err.code, err.message, err.details);
  }
  return { data: json.data as T[], meta: json.meta as PaginationMeta };
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  getPaginated: <T>(path: string) => requestPaginated<T>(path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};

export { ApiClientError };
