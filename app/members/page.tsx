'use client';

import { useState } from 'react';
import Link from 'next/link';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import AddMemberDialog from '@/components/members/AddMemberDialog';
import { DeleteButton, Pager, SearchInput, Segmented } from '@/components/ui/Controls';
import { Column, DataTable, MemberStatusLabel } from '@/components/ui/DataDisplay';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { toast } from '@/components/ui/ToastProvider';
import { deleteMember, fetchMembers, MembersResponse } from '@/lib/api/members';
import { formatCurrency, formatDate } from '@/lib/utils';

type MemberRow = MembersResponse['data'][number];
type StatusFilter = 'all' | 'active' | 'inactive';

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'active', label: 'Aktif' },
  { id: 'inactive', label: 'Tidak aktif' },
];

export default function MembersPage() {
  const queryClient = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['members', search, statusFilter, page],
    queryFn: () => fetchMembers({ search, status: statusFilter, page }),
    placeholderData: keepPreviousData,
  });

  const members = res?.data ?? [];
  const total = res?.meta?.total ?? members.length;
  const filtered = Boolean(search) || statusFilter !== 'all';

  const deleteMut = useMutation({
    mutationFn: deleteMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      toast('Anggota dihapus', 'success');
      if (members.length === 1 && page > 1) setPage(page - 1);
    },
    onError: (err: Error) => {
      toast(err.message || 'Anggota gagal dihapus', 'error');
    },
  });

  const columns: Column<MemberRow>[] = [
    { header: 'Nama', primary: true, cell: (m) => <Link href={`/members/${m.id}`} className="row-link">{m.name}</Link> },
    { header: 'No. anggota', cell: (m) => <span className="muted nowrap">{m.member_number || m.memberNumber}</span> },
    { header: 'Telepon', cell: (m) => <span className="nowrap">{m.phone || '–'}</span> },
    { header: 'Bergabung', cell: (m) => <span className="nowrap">{formatDate(m.join_date || m.joinDate)}</span> },
    { header: 'Status', cell: (m) => <MemberStatusLabel status={m.status} /> },
    { header: 'Simpanan', numeric: true, cell: (m) => formatCurrency(m.total_savings ?? 0) },
    { header: 'Sisa pinjaman', numeric: true, cell: (m) => (m.remaining_loan > 0 ? formatCurrency(m.remaining_loan) : '–') },
    {
      header: 'Hapus',
      actions: true,
      cell: (m) => (
        <DeleteButton
          label={`Hapus anggota ${m.name}`}
          pending={deleteMut.isPending && deleteMut.variables === m.id}
          onConfirm={() => deleteMut.mutate(m.id)}
        />
      ),
    },
  ];

  return (
    <AppShell
      title="Anggota"
      description={res && (filtered ? `${total} anggota cocok` : `${total} anggota terdaftar`)}
      actions={
        <button onClick={() => setAddOpen(true)} className="btn btn-light">
          <Plus size={18} aria-hidden="true" /> Tambah anggota
        </button>
      }
    >
      <div className="filters">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Cari nama, nomor, atau telepon" />
        <Segmented label="Status anggota" options={STATUS_OPTIONS} value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} />
      </div>

      <div className="panel">
        {isLoading ? (
          <LoadingState label="Memuat anggota" />
        ) : isError ? (
          <ErrorState title="Daftar anggota gagal dimuat" error={error} onRetry={refetch} />
        ) : members.length === 0 ? (
          filtered
            ? <EmptyState title="Tidak ada anggota yang cocok">Ubah kata pencarian atau pilih status lain.</EmptyState>
            : <EmptyState title="Belum ada anggota">Pilih “Tambah anggota” untuk mendaftarkan yang pertama.</EmptyState>
        ) : (
          <DataTable columns={columns} rows={members} rowKey={(m) => m.id} />
        )}
      </div>

      <Pager page={page} lastPage={res?.meta?.last_page ?? 1} onChange={setPage} />
      <AddMemberDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </AppShell>
  );
}
