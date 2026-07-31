import { apiClient } from './client';
import { LedgerEntry } from '../types';

export interface LedgerResponse {
  data: LedgerEntry[];
  meta: {
    total_credit: number;
    total_debit: number;
    final_balance: number;
    total_entries: number;
  };
}

export async function fetchLedger(params?: { search?: string; member_id?: string }): Promise<LedgerResponse> {
  const { data } = await apiClient.get<LedgerResponse>('/ledger', { params });
  return data;
}
