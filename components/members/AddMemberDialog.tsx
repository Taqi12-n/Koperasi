'use client';

import { useState } from 'react';
import { X, User, Phone, MapPin, Calendar } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMember } from '@/lib/api/members';
import { MemberStatus } from '@/lib/types';
import { todayISO } from '@/lib/utils';
import { toast } from '@/components/ui/ToastProvider';

interface AddMemberDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function AddMemberDialog({ open, onClose }: AddMemberDialogProps) {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    joinDate: todayISO(),
    status: 'active' as MemberStatus,
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: createMember,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast(`Anggota ${data.name} berhasil ditambahkan`, 'success');
      setForm({ name: '', phone: '', address: '', joinDate: todayISO(), status: 'active', notes: '' });
      setErrors({});
      onClose();
    },
    onError: (err: Error) => {
      toast(err.message || 'Gagal menambahkan anggota', 'error');
    },
  });

  if (!open) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Nama wajib diisi';
    if (!form.phone.trim()) errs.phone = 'No. telepon wajib diisi';
    if (!form.joinDate) errs.joinDate = 'Tanggal bergabung wajib diisi';
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    mutation.mutate({
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      joinDate: form.joinDate,
      status: form.status,
      notes: form.notes.trim(),
    });
  };

  const field = (key: keyof typeof form, label: string, icon: React.ReactNode, placeholder: string, required?: boolean) => (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
        {icon} {label}{required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
      </label>
      <input
        className={`input ${errors[key] ? 'input-error' : ''}`}
        placeholder={placeholder}
        value={form[key] as string}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
      />
      {errors[key] && <div style={{ color: 'var(--color-danger)', fontSize: 11.5, marginTop: 4 }}>{errors[key]}</div>}
    </div>
  );

  return (
    <div className="dialog-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog-content">
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>Tambah Anggota Baru</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginTop: 2 }}>
              Nomor anggota akan digenerate otomatis oleh backend
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ padding: 6 }}><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {field('name', 'Nama Lengkap', <User size={12} />, 'Masukkan nama lengkap', true)}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {field('phone', 'No. Telepon', <Phone size={12} />, '08xx-xxxx-xxxx', true)}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                <Calendar size={12} /> Tgl Bergabung<span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                type="date"
                className={`input ${errors.joinDate ? 'input-error' : ''}`}
                value={form.joinDate}
                onChange={(e) => setForm((f) => ({ ...f, joinDate: e.target.value }))}
              />
              {errors.joinDate && <div style={{ color: 'var(--color-danger)', fontSize: 11.5, marginTop: 4 }}>{errors.joinDate}</div>}
            </div>
          </div>

          {field('address', 'Alamat', <MapPin size={12} />, 'Masukkan alamat lengkap')}

          <div>
            <label style={{ fontSize: 12.5, fontWeight: 500, marginBottom: 6, display: 'block' }}>Status</label>
            <select
              className="input select"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as MemberStatus }))}
            >
              <option value="active">Aktif</option>
              <option value="inactive">Tidak Aktif</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">Batal</button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Tambah Anggota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
