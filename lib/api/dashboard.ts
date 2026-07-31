import { apiClient } from './client';
import { DashboardStats, MonthlyData, Transaction } from '../types';

export interface DashboardResponse {
  stats: DashboardStats;
  monthly_data: MonthlyData[];
  recent_transactions: Transaction[];
}

export async function fetchDashboardData(): Promise<DashboardResponse> {
  const { data } = await apiClient.get<{ data: DashboardResponse }>('/dashboard');
  return data.data;
}
