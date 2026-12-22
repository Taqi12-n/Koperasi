import { TransactionType } from '../types';
import { apiClient } from './client';

export type ReportType = 'savings' | 'loans' | 'installments' | 'cash' | 'members' | 'monthly';

/** Gabungan kolom dari semua laporan; tiap jenis laporan hanya mengisi sebagian. */
export interface ReportRow {
  id: number;
  date: string;
  member_name: string;
  transaction_type: TransactionType;
  description: string | null;
  amount: number;
  member_number: string;
  name: string;
  join_date: string;
  status: string;
  total_savings: number;
  total_loans: number;
  total_installments: number;
  remaining_loan: number;
  month: string;
  savings: number;
  withdrawals: number;
  loans: number;
  installments: number;
  infaq: number;
  cash_in: number;
  cash_out: number;
}

export interface ReportResponse {
  data: ReportRow[];
  meta?: Record<string, number>;
}

export async function fetchReport(type: ReportType): Promise<ReportResponse> {
  const { data } = await apiClient.get<ReportResponse>(`/reports/${type}`);
  return data;
}
