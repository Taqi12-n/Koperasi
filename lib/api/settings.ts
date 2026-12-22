import { apiClient } from './client';
import { CooperativeSettings } from '../types';

export async function fetchSettings(): Promise<CooperativeSettings> {
  const { data } = await apiClient.get<{ data: Record<string, string> }>('/settings');
  const raw = data.data || {};
  return {
    name: raw.name || 'Koperasi Al-Islam',
    address: raw.address || '',
    phone: raw.phone || '',
    email: raw.email || '',
    registrationNumber: raw.registration_number || '',
    fiscalYearStart: Number(raw.fiscal_year_start) || 1,
  };
}

export async function updateSettings(settings: Partial<CooperativeSettings>): Promise<CooperativeSettings> {
  // Nilai kosong tetap dikirim agar isian bisa dihapus.
  const payload = {
    name: settings.name,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    registration_number: settings.registrationNumber,
    fiscal_year_start: settings.fiscalYearStart,
  };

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
