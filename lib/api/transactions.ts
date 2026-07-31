import { apiClient } from './client';
import { Transaction, TransactionType } from '../types';

export interface TransactionsResponse {
  data: Transaction[];
  meta?: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface CreateTransactionPayload {
  date: string;
  member_id: string | number | null;
  transaction_type: TransactionType;
  amount: number;
  description?: string;
}

export async function fetchTransactions(params?: {
  search?: string;
  type?: string;
  member_id?: string;
  page?: number;
}): Promise<TransactionsResponse> {
  const { data } = await apiClient.get<TransactionsResponse>('/transactions', { params });
  return data;
}

export async function createTransaction(payload: CreateTransactionPayload): Promise<Transaction> {
  const { data } = await apiClient.post<{ data: Transaction; message: string }>('/transactions', payload);
  return data.data;
}

export async function deleteTransaction(id: string | number): Promise<void> {
  await apiClient.delete(`/transactions/${id}`);
}
