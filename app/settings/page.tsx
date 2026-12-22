'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import { Field } from '@/components/ui/Controls';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { toast } from '@/components/ui/ToastProvider';
import { fetchSettings, updateSettings as apiUpdateSettings } from '@/lib/api/settings';
import { CooperativeSettings } from '@/lib/types';

export default function SettingsPage() {
  const { data: settings, isLoading, error, refetch } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  });

  return (
    <AppShell narrow title="Pengaturan" description="Profil koperasi yang tampil di aplikasi dan hasil cetak.">
      <div className="panel panel-pad">
        {isLoading
          ? <LoadingState label="Memuat pengaturan" />
          : settings
            ? <SettingsForm initial={settings} />
            : <ErrorState title="Pengaturan gagal dimuat" error={error} onRetry={refetch} />}
      </div>
    </AppShell>
  );
}

function SettingsForm({ initial }: { initial: CooperativeSettings }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initial);

  const mutation = useMutation({
    mutationFn: apiUpdateSettings,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast('Pengaturan disimpan', 'success');
      setForm(data);
    },
    onError: (err: Error) => {
      toast(err.message || 'Pengaturan gagal disimpan', 'error');
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  const text = (key: 'name' | 'phone' | 'email' | 'registrationNumber', label: string, type = 'text') => (
    <Field label={label}>
      {(control) => (
        <input {...control} className="input" type={type} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
      )}
    </Field>
  );

  return (
    <form onSubmit={handleSave} className="form">
      {text('name', 'Nama koperasi')}
      <Field label="Alamat">
        {(control) => (
          <textarea {...control} className="input" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
        )}
      </Field>
      <div className="form-row">
        {text('phone', 'Telepon', 'tel')}
        {text('email', 'Email', 'email')}
      </div>
      <div className="form-row">
        {text('registrationNumber', 'Nomor badan hukum')}
        <Field label="Awal tahun buku">
          {(control) => (
            <select {...control} className="input select" value={form.fiscalYearStart} onChange={(e) => setForm((f) => ({ ...f, fiscalYearStart: Number(e.target.value) }))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{new Date(2024, m - 1).toLocaleString('id-ID', { month: 'long' })}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? 'Menyimpan...' : 'Simpan pengaturan'}
        </button>
      </div>
    </form>
  );
}
