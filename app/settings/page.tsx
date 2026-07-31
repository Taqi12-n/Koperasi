'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import { fetchSettings, updateSettings as apiUpdateSettings } from '@/lib/api/settings';
import { Building2, Phone, Mail, Hash, Calendar, RefreshCw } from 'lucide-react';
import { toast } from '@/components/ui/ToastProvider';

export default function SettingsPage() {
  const queryClient = useQueryClient();

  const { data: settings, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  });

  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    registrationNumber: '',
    fiscalYearStart: 1,
  });

  useEffect(() => {
    if (settings) {
      setForm(settings);
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: apiUpdateSettings,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast('Pengaturan berhasil disimpan di server', 'success');
      setForm(data);
    },
    onError: (err: Error) => {
      toast(err.message || 'Gagal menyimpan pengaturan', 'error');
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <AppShell>
      <div style={{ padding: '28px 32px', maxWidth: 760, margin: '0 auto', width: '100%' }} className="animate-fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Pengaturan</h1>
            <div className="page-subtitle">Konfigurasi profil koperasi di backend Laravel</div>
          </div>
        </div>

        {isLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Memuat pengaturan...
          </div>
        ) : isError ? (
          <div className="card" style={{ padding: 30, textAlign: 'center' }}>
            <div style={{ color: 'var(--color-danger)', fontWeight: 600, marginBottom: 8 }}>
              Gagal memuat pengaturan
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16 }}>
              {(error as Error)?.message}
            </div>
            <button onClick={() => refetch()} className="btn btn-secondary btn-sm" style={{ margin: '0 auto' }}>
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        ) : (
          <div className="card" style={{ padding: '24px', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <Building2 size={16} color="var(--color-primary)" />
              <h2 style={{ fontSize: 14, fontWeight: 600 }}>Profil Koperasi</h2>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 500, display: 'block', marginBottom: 6 }}>
                  Nama Koperasi <span style={{ color: 'var(--color-danger)' }}>*</span>
                </label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nama koperasi"
                />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 500, display: 'block', marginBottom: 6 }}>Alamat</label>
                <textarea
                  className="input"
                  style={{ resize: 'none', height: 72 }}
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Alamat lengkap koperasi"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                    <Phone size={12} /> Telepon
                  </label>
                  <input
                    className="input"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="021-xxxx-xxxx"
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                    <Mail size={12} /> Email
                  </label>
                  <input
                    className="input"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="admin@koperasi.co.id"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                    <Hash size={12} /> No. Badan Hukum
                  </label>
                  <input
                    className="input"
                    value={form.registrationNumber}
                    onChange={(e) => setForm((f) => ({ ...f, registrationNumber: e.target.value }))}
                    placeholder="xxxx/KOP/2024"
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                    <Calendar size={12} /> Tahun Fiskal Mulai (Bulan)
                  </label>
                  <select
                    className="input select"
                    value={form.fiscalYearStart}
                    onChange={(e) => setForm((f) => ({ ...f, fiscalYearStart: Number(e.target.value) }))}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {new Date(2024, m - 1).toLocaleString('id-ID', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                  {mutation.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div style={{ marginTop: 16, fontSize: 12, color: 'var(--color-text-muted)', textAlign: 'center' }}>
          Tersambung ke REST API Laravel (http://localhost:8000/api) • Versi Production 1.0.0
        </div>
      </div>
    </AppShell>
  );
}
