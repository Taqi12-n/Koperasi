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

export interface LedgerFilters {
  search?: string;
  member_id?: string;
  type?: string;
  date_from?: string;
  date_to?: string;
}

export async function fetchLedger(params?: LedgerFilters): Promise<LedgerResponse> {
  const { data } = await apiClient.get<LedgerResponse>('/ledger', { params });
  return data;
}
