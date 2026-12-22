'use client';

import { useState } from 'react';
import { X, Calendar, User, Tag, DollarSign, FileText } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchMemberOptions, MemberOption } from '@/lib/api/members';
import { createTransaction } from '@/lib/api/transactions';
import { todayISO } from '@/lib/date';
import { needsMember, selectableMembers } from '@/lib/transactionForm';
import { TransactionType, TRANSACTION_TYPE_GROUPS, TRANSACTION_TYPE_LABELS } from '@/lib/types';
import { formatAmountInput, parseAmount } from '@/lib/utils';
import { toast } from '@/components/ui/ToastProvider';

interface AddTransactionDialogProps {
  open: boolean;
  onClose: () => void;
  defaultMemberId?: string;
}

const EMPTY_MEMBERS: MemberOption[] = [];

function initialForm(defaultMemberId?: string) {
  return {
    date: todayISO(),
    memberId: defaultMemberId || '',
    type: 'mandatory_savings' as TransactionType,
    amount: '',
    description: '',
  };
}

export default function AddTransactionDialog({ open, onClose, defaultMemberId }: AddTransactionDialogProps) {
  const queryClient = useQueryClient();

  const { data: members = EMPTY_MEMBERS } = useQuery({
    queryKey: ['members', 'options'],
    queryFn: fetchMemberOptions,
    enabled: open,
  });

  const [form, setForm] = useState(() => initialForm(defaultMemberId));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const closeDialog = () => {
    setForm(initialForm(defaultMemberId));
    setErrors({});
    onClose();
  };

  const mutation = useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['memberDetail'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      toast(`Transaksi berhasil ditambahkan — ${TRANSACTION_TYPE_LABELS[form.type]}`, 'success');
      closeDialog();
    },
    onError: (err: Error) => {
      toast(err.message || 'Gagal menyimpan transaksi', 'error');
    },
  });

  if (!open) return null;

  const isNoMemberType = !needsMember(form.type);
  const memberChoices = selectableMembers(form.type, members);
  // Pilihan sebelumnya bisa menjadi tidak sah setelah jenis transaksi diganti.
  const memberId = memberChoices.some((m) => String(m.id) === String(form.memberId)) ? form.memberId : '';

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.date) errs.date = 'Tanggal wajib diisi';
    if (!isNoMemberType && !memberId) errs.memberId = 'Pilih anggota';
    if (!form.type) errs.type = 'Pilih jenis transaksi';
    if (!form.amount || parseAmount(form.amount) <= 0) errs.amount = 'Jumlah harus lebih dari 0';
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    mutation.mutate({
      date: form.date,
      member_id: isNoMemberType ? null : memberId,
      transaction_type: form.type,
      amount: parseAmount(form.amount),
      description: form.description.trim(),
    });
  };

  return (
    <div className="dialog-overlay" onClick={(e) => { if (e.target === e.currentTarget) closeDialog(); }}>
      <div className="dialog-content">
        {/* Header */}
        <div
          style={{
            padding: '20px 24px 16px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>Tambah Transaksi</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginTop: 2 }}>
              Semua data akan diperbarui otomatis
            </div>
          </div>
          <button onClick={closeDialog} className="btn btn-ghost btn-sm" style={{ padding: 6 }}>
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '20px 24px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            {/* Date */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6, color: 'var(--color-text)' }}>
                <Calendar size={12} />
                Tanggal
              </label>
              <input
                type="date"
                className={`input ${errors.date ? 'input-error' : ''}`}
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
              {errors.date && <div style={{ color: 'var(--color-danger)', fontSize: 11.5, marginTop: 4 }}>{errors.date}</div>}
            </div>

            {/* Transaction Type */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6, color: 'var(--color-text)' }}>
                <Tag size={12} />
                Jenis Transaksi
              </label>
              <select
                className={`input select ${errors.type ? 'input-error' : ''}`}
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as TransactionType }))}
              >
                {TRANSACTION_TYPE_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.types.map((type) => (
                      <option key={type} value={type}>{TRANSACTION_TYPE_LABELS[type]}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {errors.type && <div style={{ color: 'var(--color-danger)', fontSize: 11.5, marginTop: 4 }}>{errors.type}</div>}
            </div>
          </div>

          {/* Member (tidak ditampilkan untuk infaq dan kas) */}
          {!isNoMemberType && (
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6, color: 'var(--color-text)' }}>
                <User size={12} />
                Anggota
              </label>
              <select
                className={`input select ${errors.memberId ? 'input-error' : ''}`}
                value={memberId}
                onChange={(e) => setForm((f) => ({ ...f, memberId: e.target.value }))}
              >
                <option value="">— Pilih anggota —</option>
                {memberChoices.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.member_number} — {m.name}{m.status === 'inactive' ? ' (tidak aktif)' : ''}
                  </option>
                ))}
              </select>
              {errors.memberId && <div style={{ color: 'var(--color-danger)', fontSize: 11.5, marginTop: 4 }}>{errors.memberId}</div>}
            </div>
          )}

          {/* Amount */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6, color: 'var(--color-text)' }}>
              <DollarSign size={12} />
              Jumlah (Rp)
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)',
                fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 500,
              }}>
                Rp
              </span>
              <input
                type="text"
                className={`input ${errors.amount ? 'input-error' : ''}`}
                style={{ paddingLeft: 30 }}
                placeholder="0"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: formatAmountInput(e.target.value) }))}
              />
            </div>
            {errors.amount && <div style={{ color: 'var(--color-danger)', fontSize: 11.5, marginTop: 4 }}>{errors.amount}</div>}
          </div>

          {/* Description */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, marginBottom: 6, color: 'var(--color-text)' }}>
              <FileText size={12} />
              Keterangan <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>(opsional)</span>
            </label>
            <textarea
              className="input"
              style={{ resize: 'none', height: 72 }}
              placeholder="Tambahkan keterangan transaksi..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" onClick={closeDialog} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
