'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMember } from '@/lib/api/members';
import { MemberStatus } from '@/lib/types';
import { todayISO } from '@/lib/date';
import { Field } from '@/components/ui/Controls';
import Modal from '@/components/ui/Modal';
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
      toast(`${data.name} terdaftar sebagai anggota`, 'success');
      setForm({ name: '', phone: '', address: '', joinDate: todayISO(), status: 'active', notes: '' });
      setErrors({});
      onClose();
    },
    onError: (err: Error) => {
      toast(err.message || 'Anggota gagal ditambahkan', 'error');
    },
  });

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

  const input = (key: 'name' | 'phone' | 'address' | 'joinDate', label: string, props: React.ComponentProps<'input'> & { hint?: string } = {}) => {
    const { hint, ...inputProps } = props;
    return (
      <Field label={label} hint={hint} error={errors[key]}>
        {(control) => (
          <input {...control} {...inputProps} className="input" value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
        )}
      </Field>
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Tambah anggota" description="Nomor anggota dibuat otomatis.">
      <form onSubmit={handleSubmit} className="form" noValidate>
        {input('name', 'Nama lengkap', { autoComplete: 'off' })}
        <div className="form-row">
          {input('phone', 'Nomor telepon', { type: 'tel', placeholder: '0812 3456 7890' })}
          {input('joinDate', 'Tanggal bergabung', { type: 'date' })}
        </div>
        {input('address', 'Alamat', { hint: 'opsional' })}
        <Field label="Status">
          {(control) => (
            <select {...control} className="input select" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as MemberStatus }))}>
              <option value="active">Aktif</option>
              <option value="inactive">Tidak aktif</option>
            </select>
          )}
        </Field>
        <div className="form-actions">
          <button type="button" onClick={onClose} className="btn btn-soft">Batal</button>
          <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Menyimpan...' : 'Tambah anggota'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
