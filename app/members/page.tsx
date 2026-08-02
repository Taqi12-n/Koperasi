'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import AppShell from '@/components/layout/AppShell';
import AddMemberDialog from '@/components/members/AddMemberDialog';
import { deleteMember, fetchMembers } from '@/lib/api/members';
import { Member } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Search, Users, ChevronRight, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from '@/components/ui/ToastProvider';

type MemberRow = Member & {
  totalSavings?: number;
  totalLoans?: number;
  totalInstallments?: number;
  remainingLoan?: number;
};

const EMPTY_MEMBERS: Awaited<ReturnType<typeof fetchMembers>> = [];
const columnHelper = createColumnHelper<MemberRow>();

export default function MembersPage() {
  const queryClient = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | number | null>(null);

  const { data: members = EMPTY_MEMBERS, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['members', search, statusFilter],
    queryFn: () => fetchMembers({ search, status: statusFilter }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      toast('Anggota berhasil dihapus', 'success');
      setConfirmDelete(null);
    },
    onError: (err: Error) => {
      toast(err.message || 'Gagal menghapus anggota', 'error');
    },
  });
  const deleteMemberMutate = deleteMut.mutate;
  const isDeletingMember = deleteMut.isPending;

  const columns = useMemo(
    () => [
      columnHelper.accessor('member_number', {
        header: 'No. Anggota',
        cell: (info) => (
          <span style={{ fontFamily: 'monospace', fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
            {info.getValue() || info.row.original.memberNumber}
          </span>
        ),
      }),
      columnHelper.accessor('name', {
        header: 'Nama',
        cell: (info) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'var(--color-primary-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--color-primary)',
                flexShrink: 0,
              }}
            >
              {(info.getValue() || '').charAt(0).toUpperCase()}
            </div>
            <span style={{ fontWeight: 500 }}>{info.getValue()}</span>
          </div>
        ),
      }),
      columnHelper.accessor('phone', {
        header: 'No. Telepon',
        cell: (info) => <span style={{ color: 'var(--color-text-secondary)' }}>{info.getValue() || '—'}</span>,
      }),
      columnHelper.accessor((row) => row.join_date || row.joinDate, {
        id: 'join_date',
        header: 'Tgl Bergabung',
        cell: (info) => <span style={{ color: 'var(--color-text-secondary)' }}>{formatDate(info.getValue())}</span>,
      }),
      columnHelper.accessor((row) => row.total_savings ?? row.totalSavings ?? 0, {
        id: 'total_savings',
        header: () => <div className="numeric">Total Simpanan</div>,
        cell: (info) => (
          <div className="numeric" style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>
            {formatCurrency(info.getValue())}
          </div>
        ),
      }),
      columnHelper.accessor((row) => row.remaining_loan ?? row.remainingLoan ?? 0, {
        id: 'remaining_loan',
        header: () => <div className="numeric">Sisa Pinjaman</div>,
        cell: (info) => {
          const val = info.getValue();
          return (
            <div className="numeric" style={{ fontWeight: 600, color: val > 0 ? 'var(--color-warning)' : 'var(--color-text-muted)' }}>
              {val > 0 ? formatCurrency(val) : '—'}
            </div>
          );
        },
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const status = info.getValue();
          return (
            <span className={`badge ${status === 'active' ? 'badge-green' : 'badge-gray'}`}>
              {status === 'active' ? 'Aktif' : 'Tidak Aktif'}
            </span>
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: () => null,
        cell: (info) => {
          const member = info.row.original;

          if (confirmDelete === member.id) {
            return (
              <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                <button
                  onClick={() => deleteMemberMutate(member.id)}
                  disabled={isDeletingMember}
                  className="btn btn-danger btn-sm"
                  style={{ padding: '3px 8px', fontSize: 11 }}
                >
                  Ya
                </button>
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '3px 8px', fontSize: 11 }}
                >
                  Batal
                </button>
              </div>
            );
          }

          return (
            <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setConfirmDelete(member.id)}
                className="btn btn-ghost btn-sm"
                style={{ padding: '4px 6px', color: 'var(--color-text-muted)' }}
                title="Hapus anggota"
                aria-label={`Hapus anggota ${member.name}`}
              >
                <Trash2 size={13} />
              </button>
              <Link href={`/members/${member.id}`} className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }}>
                <ChevronRight size={14} />
              </Link>
            </div>
          );
        },
      }),
    ],
    [confirmDelete, deleteMemberMutate, isDeletingMember]
  );

  const table = useReactTable({
    data: members,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 15,
      },
    },
  });

  return (
    <AppShell>
      <div style={{ padding: 'clamp(16px, 4vw, 32px) clamp(16px, 4vw, 32px)', maxWidth: 1400, margin: '0 auto', width: '100%' }} className="animate-fade-in">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Anggota</h1>
            <div className="page-subtitle">{members.length} anggota terdaftar</div>
          </div>
          <button onClick={() => setAddOpen(true)} className="btn btn-primary">
            <Plus size={15} />
            Tambah Anggota
          </button>
        </div>

        {/* Filters */}
        <div
          style={{
            display: 'flex',
            gap: 10,
            marginBottom: 18,
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 32 }}
              placeholder="Cari nama, nomor anggota, telepon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {(['all', 'active', 'inactive'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className="btn btn-sm"
                style={{
                  background: statusFilter === s ? 'var(--color-primary)' : 'var(--color-card)',
                  color: statusFilter === s ? '#fff' : 'var(--color-text-secondary)',
                  border: '1px solid ' + (statusFilter === s ? 'var(--color-primary)' : 'var(--color-border)'),
                }}
              >
                {s === 'all' ? 'Semua' : s === 'active' ? 'Aktif' : 'Tidak Aktif'}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="card" style={{ overflow: 'hidden' }}>
          {isLoading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
              Memuat data anggota...
            </div>
          ) : isError ? (
            <div className="empty-state">
              <div style={{ color: 'var(--color-danger)', fontWeight: 600, marginBottom: 8 }}>Gagal memuat data</div>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16 }}>{(error as Error)?.message}</div>
              <button onClick={() => refetch()} className="btn btn-secondary btn-sm" style={{ margin: '0 auto' }}>
                <RefreshCw size={14} /> Coba Lagi
              </button>
            </div>
          ) : members.length === 0 ? (
            <div className="empty-state">
              <Users size={40} style={{ margin: '0 auto 12px', color: 'var(--color-text-muted)', display: 'block' }} />
              <div className="empty-state-title">
                {search || statusFilter !== 'all' ? 'Tidak ada anggota ditemukan' : 'Belum ada anggota'}
              </div>
              <div className="empty-state-desc">
                {search || statusFilter !== 'all'
                  ? 'Coba ubah filter atau kata kunci pencarian'
                  : 'Klik "Tambah Anggota" untuk mendaftarkan anggota pertama'}
              </div>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <table className="data-table desktop-table">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <th key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Mobile card list */}
              <div className="mobile-card-list" style={{ padding: '12px 16px' }}>
                {table.getRowModel().rows.map((row) => {
                  const m = row.original;
                  return (
                    <Link key={m.id} href={`/members/${m.id}`} style={{ textDecoration: 'none' }}>
                      <div className="mobile-card-item" style={{ cursor: 'pointer' }}>
                        <div className="mobile-card-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%',
                              background: 'var(--color-primary-light)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontWeight: 700, fontSize: 14, color: 'var(--color-primary)', flexShrink: 0,
                            }}>
                              {m.name.charAt(0)}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13.5 }}>{m.name}</div>
                              <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                                {m.member_number || (m as any).memberNumber}
                              </div>
                            </div>
                          </div>
                          <span className={`badge ${m.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                            {m.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                          </span>
                        </div>
                        {m.phone && (
                          <div className="mobile-card-row" style={{ marginTop: 6 }}>
                            <span className="mobile-card-label">Telepon</span>
                            <span className="mobile-card-value">{m.phone}</span>
                          </div>
                        )}
                        <div className="mobile-card-row">
                          <span className="mobile-card-label">Bergabung</span>
                          <span className="mobile-card-value">{formatDate(m.join_date || (m as any).joinDate)}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Pagination controls */}
        {table.getPageCount() > 1 && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 14, justifyContent: 'center' }}>
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="btn btn-secondary btn-sm"
            >
              &lsaquo; Sebelumnya
            </button>
            <span style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', padding: '0 8px' }}>
              {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
            </span>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="btn btn-secondary btn-sm"
            >
              Berikutnya &rsaquo;
            </button>
          </div>
        )}

        <div style={{ marginTop: 12, fontSize: 12, color: 'var(--color-text-muted)' }}>
          Menampilkan {table.getRowModel().rows.length} dari {members.length} anggota
        </div>
      </div>

      <AddMemberDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </AppShell>
  );
}
