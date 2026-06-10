// src/api/adminApi.ts
const BASE_URL = '/api/admin';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // не JSON – оставим как есть
  }

  if (!res.ok) {
    console.error('adminApi error', res.status, data || text);
    const msg =
      (data && (data.message || data.error)) ||
      `Ошибка администратора (${res.status})`;
    throw new Error(msg);
  }

  return data as T;
}

export const adminApi = {
  getUsers() {
    return request<{
      id: number;
      email: string | null;
      name: string | null;
      roles: string[];
      is_active: boolean;
    }[]>('/users', { method: 'GET' });
  },

  saveUser(payload: {
    id?: number;
    email: string;
    name: string | null;
    roles: string[];
    is_active: boolean;
  }) {
    if (payload.id) {
      return request(`/users/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    }
    return request('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteUser(id: number) {
    return request(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};