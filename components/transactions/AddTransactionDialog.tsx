'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import TransactionTypeSelect from './TransactionTypeSelect';
import { fetchMemberOptions, MemberOption } from '@/lib/api/members';
import { createTransaction } from '@/lib/api/transactions';
import { todayISO } from '@/lib/date';
import { needsMember, selectableMembers } from '@/lib/transactionForm';
import { TransactionType, TRANSACTION_TYPE_LABELS } from '@/lib/types';
import { formatAmountInput, parseAmount } from '@/lib/utils';
import { Field } from '@/components/ui/Controls';
import Modal from '@/components/ui/Modal';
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
      toast(`${TRANSACTION_TYPE_LABELS[form.type]} dicatat`, 'success');
      closeDialog();
    },
    onError: (err: Error) => {
      toast(err.message || 'Transaksi gagal dicatat', 'error');
    },
  });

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
    <Modal open={open} onClose={closeDialog} title="Catat transaksi" description="Saldo dan laporan ikut diperbarui.">
      <form onSubmit={handleSubmit} className="form" noValidate>
        <div className="form-row">
          <Field label="Jenis transaksi" error={errors.type}>
            {(control) => (
              <TransactionTypeSelect {...control} value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as TransactionType }))} />
            )}
          </Field>
          <Field label="Tanggal" error={errors.date}>
            {(control) => (
              <input {...control} type="date" className="input" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            )}
          </Field>
        </div>

        {/* Infaq dan kas tidak terikat pada anggota */}
        {!isNoMemberType && (
          <Field label="Anggota" error={errors.memberId}>
            {(control) => (
              <select {...control} className="input select" value={memberId} onChange={(e) => setForm((f) => ({ ...f, memberId: e.target.value }))}>
                <option value="">Pilih anggota</option>
                {memberChoices.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.member_number}{m.status === 'inactive' ? ', tidak aktif' : ''})
                  </option>
                ))}
              </select>
            )}
          </Field>
        )}

        <Field label="Jumlah" error={errors.amount}>
          {(control) => (
            <div className="affix">
              <span aria-hidden="true">Rp</span>
              <input
                {...control}
                type="text"
                inputMode="numeric"
                className="input"
                placeholder="0"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: formatAmountInput(e.target.value) }))}
              />
            </div>
          )}
        </Field>

        <Field label="Keterangan" hint="opsional">
          {(control) => (
            <textarea {...control} className="input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          )}
        </Field>

        <div className="form-actions">
          <button type="button" onClick={closeDialog} className="btn btn-soft">Batal</button>
          <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Menyimpan...' : 'Catat transaksi'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
