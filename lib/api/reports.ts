import { apiClient } from './client';

export async function fetchReport(type: string, params?: Record<string, any>): Promise<any> {
  const { data } = await apiClient.get(`/reports/${type}`, { params });
  return data;
}
