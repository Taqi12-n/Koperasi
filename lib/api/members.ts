import { apiClient } from './client';
import { Member, MemberStatus, Transaction } from '../types';

export interface MembersResponse {
  data: (Member & {
    total_savings: number;
    total_loans: number;
    total_installments: number;
    remaining_loan: number;
  })[];
  meta?: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface MemberDetailResponse extends Member {
  total_savings: number;
  total_loans: number;
  total_installments: number;
  remaining_loan: number;
  transactions?: Transaction[];
}

export async function fetchMembers(params?: { search?: string; status?: string; page?: number }): Promise<MembersResponse> {
  const { data } = await apiClient.get<MembersResponse>('/members', { params });
  return data;
}

export interface MemberOption {
  id: number;
  member_number: string;
  name: string;
  status: MemberStatus;
}

/** Seluruh anggota tanpa paginasi, untuk pilihan di form dan filter. */
export async function fetchMemberOptions(): Promise<MemberOption[]> {
  const { data } = await apiClient.get<{ data: MemberOption[] }>('/members/options');
  return data.data;
}

export async function fetchMemberDetail(id: string | number): Promise<MemberDetailResponse> {
  const { data } = await apiClient.get<{ data: MemberDetailResponse }>(`/members/${id}`);
  return data.data;
}

export async function createMember(payload: Omit<Member, 'id' | 'memberNumber'>): Promise<Member> {
  const { data } = await apiClient.post<{ data: Member; message: string }>('/members', {
    name: payload.name,
    phone: payload.phone,
    address: payload.address,
    join_date: payload.joinDate,
    status: payload.status,
    notes: payload.notes,
  });
  return data.data;
}

export async function updateMember(id: string | number, payload: Partial<Member>): Promise<Member> {
  const { data } = await apiClient.put<{ data: Member; message: string }>(`/members/${id}`, payload);
  return data.data;
}

export async function deleteMember(id: string | number): Promise<void> {
  await apiClient.delete(`/members/${id}`);
}
