import { apiClient } from './client';
import { DashboardStats, MonthlyData, Transaction, UpcomingInstallment } from '../types';

export interface DashboardResponse {
  stats: DashboardStats;
  monthly_data: MonthlyData[];
  recent_transactions: Transaction[];
  upcoming_installments: UpcomingInstallment[];
}

export async function fetchDashboardData(): Promise<DashboardResponse> {
  const { data } = await apiClient.get<{ data: DashboardResponse }>('/dashboard');
  return data.data;
}
