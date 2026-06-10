// src/api/auth.ts
import { apiRequest } from './client';

export type ApiUser = {
  id: number;
  email: string | null;
  display_name: string | null;
  phone: string | null;      // ← добавили телефон
  roles?: string[];
};

export async function requestMagicLink(
  email: string,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/auth/request-magic-link', {
    method: 'POST',
    body: { email },
  });
}

// ответ: плоский user, кука ставится в контроллере
export async function verifyMagicLink(token: string): Promise<ApiUser> {
  return apiRequest<ApiUser>('/auth/verify-magic-link', {
    method: 'POST',
    body: { token },
  });
}

export async function fetchMe(): Promise<ApiUser> {
  return apiRequest<ApiUser>('/auth/me', { method: 'GET' });
}

// updateProfile тоже возвращает плоский user, кука обновляется в контроллере
export async function updateProfile(
  data: { display_name: string | null },
): Promise<ApiUser> {
  return apiRequest<ApiUser>('/auth/me', {
    method: 'PUT',
    body: data,
  });
}