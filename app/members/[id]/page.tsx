'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import TransactionTable from '@/components/transactions/TransactionTable';
import { Figures, MemberStatusLabel } from '@/components/ui/DataDisplay';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { toast } from '@/components/ui/ToastProvider';
import { fetchMemberDetail, updateMember } from '@/lib/api/members';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [confirmStatus, setConfirmStatus] = useState(false);

  const { data: member, isLoading, error, refetch } = useQuery({
    queryKey: ['memberDetail', id],
    queryFn: () => fetchMemberDetail(id),
  });

  const statusMutation = useMutation({
    mutationFn: (newStatus: 'active' | 'inactive') => updateMember(id, { status: newStatus }),
    onSuccess: (_, newStatus) => {
      queryClient.invalidateQueries({ queryKey: ['memberDetail', id] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast(newStatus === 'active' ? 'Anggota diaktifkan' : 'Anggota dinonaktifkan', 'success');
      setConfirmStatus(false);
    },
    onError: (err: Error) => {
      toast(err.message || 'Status gagal diubah', 'error');
      setConfirmStatus(false);
    },
  });

  const active = member?.status === 'active';
  const statusAction = active ? 'Nonaktifkan' : 'Aktifkan';
  const remaining = member?.remaining_loan ?? 0;
  const transactions = member?.transactions ?? [];

  return (
    <AppShell
      memberId={id}
      title={member?.name ?? 'Anggota'}
      description={member && <>Nomor anggota {member.member_number || member.memberNumber}</>}
      actions={member && (confirmStatus ? (
        <>
          <button
            onClick={() => statusMutation.mutate(active ? 'inactive' : 'active')}
            disabled={statusMutation.isPending}
            className={`btn ${active ? 'btn-danger' : 'btn-primary'}`}
          >
            {statusMutation.isPending ? 'Menyimpan...' : `Ya, ${statusAction.toLowerCase()}`}
          </button>
          <button onClick={() => setConfirmStatus(false)} className="btn btn-light">Batal</button>
        </>
      ) : (
        <button onClick={() => setConfirmStatus(true)} className="btn btn-light">{statusAction}</button>
      ))}
    >
      <div><Link href="/members" className="text-link">Kembali ke daftar anggota</Link></div>

      {isLoading ? (
        <div className="panel"><LoadingState label="Memuat data anggota" /></div>
      ) : !member ? (
        <div className="panel"><ErrorState title="Data anggota gagal dimuat" error={error} onRetry={refetch} /></div>
      ) : (
        <>
          <dl className="panel panel-tint panel-pad facts">
            <div><dt>Status</dt><dd><MemberStatusLabel status={member.status} /></dd></div>
            <div><dt>Bergabung</dt><dd>{formatDate(member.join_date || member.joinDate)}</dd></div>
            <div><dt>Telepon</dt><dd>{member.phone || '–'}</dd></div>
            <div><dt>Alamat</dt><dd>{member.address || '–'}</dd></div>
          </dl>

          <Figures
            items={[
              { label: 'Simpanan', value: formatCurrency(member.total_savings ?? 0) },
              { label: 'Total pinjaman', value: formatCurrency(member.total_loans ?? 0) },
              { label: 'Sudah diangsur', value: formatCurrency(member.total_installments ?? 0) },
              { label: 'Sisa pinjaman', value: remaining > 0 ? formatCurrency(remaining) : member.total_loans > 0 ? 'Lunas' : 'Tidak ada' },
            ]}
          />

          <section className="panel">
            <div className="panel-head">
              <h2>Riwayat transaksi</h2>
              <span className="muted">{transactions.length} transaksi</span>
            </div>
            {transactions.length === 0
              ? <EmptyState title="Belum ada transaksi">Pilih “Catat transaksi” di bagian atas. Nama anggota ini akan langsung terpilih.</EmptyState>
              : <TransactionTable transactions={transactions} hideMember />}
          </section>
        </>
      )}
    </AppShell>
  );
}
