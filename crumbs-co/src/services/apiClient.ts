/**
 * API client stub. Services currently return mocked data; when the backend is
 * ready, swap their internals to call `apiClient` instead.
 *
 * Planned endpoints:
 *   POST /auth/signup, POST /auth/login, GET /auth/me
 *   GET /products, GET /products/:id
 *   POST /orders, GET /orders, GET /orders/:id
 *   POST /payments/create-intent, POST /payments/verify
 */
export const baseURL = import.meta.env.VITE_API_URL ?? '';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export async function apiClient<T>(
  path: string,
  options: { method?: Method; body?: unknown; token?: string } = {},
): Promise<T> {
  const res = await fetch(`${baseURL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${await res.text()}`);
  }
  return (await res.json()) as T;
}
