import { apiClient } from './client';

export async function login(username: string, password: string): Promise<string> {
  const { data } = await apiClient.post<{ data: { token: string } }>('/auth/login', { username, password });
  return data.data.token;
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}
