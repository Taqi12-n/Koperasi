import { apiClient } from './client';
import { CooperativeSettings } from '../types';

export async function fetchSettings(): Promise<CooperativeSettings> {
  const { data } = await apiClient.get<{ data: Record<string, string> }>('/settings');
  const raw = data.data || {};
  return {
    name: raw.name || 'Koperasi Simpan Pinjam Bersama',
    address: raw.address || 'Jl. Koperasi No. 1, Jakarta Pusat 10110',
    phone: raw.phone || '021-1234-5678',
    email: raw.email || 'admin@koperasibersama.co.id',
    registrationNumber: raw.registration_number || '1234/KOP/2024',
    fiscalYearStart: Number(raw.fiscal_year_start) || 1,
  };
}

export async function updateSettings(settings: Partial<CooperativeSettings>): Promise<CooperativeSettings> {
  const payload: Record<string, any> = {};
  if (settings.name) payload.name = settings.name;
  if (settings.address) payload.address = settings.address;
  if (settings.phone) payload.phone = settings.phone;
  if (settings.email) payload.email = settings.email;
  if (settings.registrationNumber) payload.registration_number = settings.registrationNumber;
  if (settings.fiscalYearStart) payload.fiscal_year_start = settings.fiscalYearStart;

  const { data } = await apiClient.put<{ data: Record<string, string>; message: string }>('/settings', payload);
  const raw = data.data || {};
  return {
    name: raw.name || '',
    address: raw.address || '',
    phone: raw.phone || '',
    email: raw.email || '',
    registrationNumber: raw.registration_number || '',
    fiscalYearStart: Number(raw.fiscal_year_start) || 1,
  };
}
