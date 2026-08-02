'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import AddTransactionDialog from '@/components/transactions/AddTransactionDialog';
import { fetchTransactions, deleteTransaction } from '@/lib/api/transactions';
import { formatCurrency, formatDate } from '@/lib/utils';
import { TRANSACTION_TYPE_LABELS, TRANSACTION_CATEGORIES, TransactionType } from '@/lib/types';
import { Plus, Search, Trash2, ArrowLeftRight, RefreshCw } from 'lucide-react';
import { toast } from '@/components/ui/ToastProvider';

function txColor(type: TransactionType): string {
  if (TRANSACTION_CATEGORIES.savings.includes(type))      return 'var(--color-secondary)';
  if (type === 'loan_disbursement')                        return 'var(--color-warning)';
  if (type === 'loan_installment')                         return 'var(--color-primary)';
  if (type === 'infaq')                                    return 'var(--color-infaq)';
  // Legacy types
  if (type === 'cash_in')                                  return 'var(--color-secondary)';
  return 'var(--color-danger)';
}

export default function TransactionsPage() {
  const queryClient = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState<string | number | null>(null);

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['transactions', search, typeFilter, page],
    queryFn: () => fetchTransactions({ search, type: typeFilter, page }),
  });

  const transactions = res?.data || [];
  const meta = res?.meta;

  const deleteMut = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      toast('Transaksi berhasil dihapus', 'success');
      setConfirmDelete(null);
    },
    onError: (err: Error) => {
      toast(err.message || 'Gagal menghapus transaksi', 'error');
    },
  });

  return (
    <AppShell>
      <div style={{ padding: 'clamp(16px, 4vw, 32px) clamp(16px, 4vw, 32px)', maxWidth: 1400, margin: '0 auto', width: '100%' }} className="animate-fade-in">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Transaksi</h1>
            <div className="page-subtitle">{meta?.total ?? transactions.length} transaksi tercatat</div>
          </div>
          <button onClick={() => setAddOpen(true)} className="btn btn-primary">
            <Plus size={15} />
            Tambah Transaksi
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: 320 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input className="input" style={{ paddingLeft: 32 }} placeholder="Cari transaksi..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select
            className="input select"
            style={{ width: 220 }}
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          >
            <option value="all">Semua Jenis</option>
            <optgroup label="Simpanan">
              <option value="mandatory_savings">Simpanan Wajib</option>
              <option value="principal_savings">Simpanan Pokok</option>
              <option value="voluntary_savings">Simpanan Sukarela</option>
            </optgroup>
            <optgroup label="Pinjaman">
              <option value="loan_disbursement">Pencairan Pinjaman</option>
              <option value="loan_installment">Angsuran Pinjaman</option>
            </optgroup>
            <optgroup label="Infaq">
              <option value="infaq">Infaq</option>
            </optgroup>
          </select>
        </div>

        {/* Table */}
        <div className="card" style={{ overflow: 'hidden' }}>
          {isLoading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
              Memuat transaksi...
            </div>
          ) : isError ? (
            <div className="empty-state">
              <div style={{ color: 'var(--color-danger)', fontWeight: 600, marginBottom: 8 }}>Gagal memuat transaksi</div>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16 }}>{(error as Error)?.message}</div>
              <button onClick={() => refetch()} className="btn btn-secondary btn-sm" style={{ margin: '0 auto' }}>
                <RefreshCw size={14} /> Coba Lagi
              </button>
            </div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <ArrowLeftRight size={40} style={{ margin: '0 auto 12px', color: 'var(--color-text-muted)', display: 'block' }} />
              <div className="empty-state-title">
                {search || typeFilter !== 'all' ? 'Tidak ada transaksi ditemukan' : 'Belum ada transaksi'}
              </div>
              <div className="empty-state-desc">
                {search || typeFilter !== 'all' ? 'Ubah filter atau kata kunci pencarian' : 'Tambahkan transaksi pertama Anda'}
              </div>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <table className="data-table desktop-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Anggota</th>
                    <th>Jenis Transaksi</th>
                    <th>Keterangan</th>
                    <th className="numeric">Jumlah</th>
                    <th style={{ width: 48 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx: any) => {
                    const type = tx.transaction_type || tx.type;
                    const memberName = tx.member_name || tx.memberName;
                    const color = txColor(type as TransactionType);
                    return (
                      <tr key={tx.id}>
                        <td style={{ color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>{formatDate(tx.date)}</td>
                        <td style={{ fontWeight: 500 }}>{memberName}</td>
                        <td>
                          <span className="badge" style={{ background: color + '16', color }}>
                            {TRANSACTION_TYPE_LABELS[type as TransactionType] || type}
                          </span>
                        </td>
                        <td style={{ color: 'var(--color-text-secondary)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {tx.description || '—'}
                        </td>
                        <td className="numeric" style={{ fontWeight: 600, color, fontVariantNumeric: 'tabular-nums' }}>
                          {formatCurrency(tx.amount)}
                        </td>
                        <td>
                          {confirmDelete === tx.id ? (
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button onClick={() => deleteMut.mutate(tx.id)} disabled={deleteMut.isPending} className="btn btn-danger btn-sm" style={{ padding: '3px 8px', fontSize: 11 }}>Ya</button>
                              <button onClick={() => setConfirmDelete(null)} className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11 }}>Batal</button>
                            </div>
                          ) : (
                            <button onClick={() => setConfirmDelete(tx.id)} className="btn btn-ghost btn-sm" style={{ padding: '4px 6px', color: 'var(--color-text-muted)' }}>
                              <Trash2 size={13} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mobile card list */}
              <div className="mobile-card-list" style={{ padding: '12px 16px' }}>
                {transactions.map((tx: any) => {
                  const type = tx.transaction_type || tx.type;
                  const memberName = tx.member_name || tx.memberName;
                  const color = txColor(type as TransactionType);
                  return (
                    <div key={tx.id} className="mobile-card-item">
                      <div className="mobile-card-row">
                        <div>
                          <span className="badge" style={{ background: color + '16', color, marginBottom: 4 }}>
                            {TRANSACTION_TYPE_LABELS[type as TransactionType] || type}
                          </span>
                          <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{formatDate(tx.date)}</div>
                        </div>
                        <div style={{ fontWeight: 700, color, fontSize: 14, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
                          {formatCurrency(tx.amount)}
                        </div>
                      </div>
                      {memberName && (
                        <div className="mobile-card-row" style={{ marginTop: 6 }}>
                          <span className="mobile-card-label">Anggota</span>
                          <span className="mobile-card-value">{memberName}</span>
                        </div>
                      )}
                      {tx.description && (
                        <div className="mobile-card-row">
                          <span className="mobile-card-label">Keterangan</span>
                          <span className="mobile-card-value" style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{tx.description}</span>
                        </div>
                      )}
                      <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
                        {confirmDelete === tx.id ? (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => deleteMut.mutate(tx.id)} disabled={deleteMut.isPending} className="btn btn-danger btn-sm" style={{ fontSize: 11 }}>Ya, Hapus</button>
                            <button onClick={() => setConfirmDelete(null)} className="btn btn-secondary btn-sm" style={{ fontSize: 11 }}>Batal</button>
                          </div>
                        ) : (
                          <button onClick={() => setConfirmDelete(tx.id)} className="btn btn-ghost btn-sm" style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>
                            <Trash2 size={12} /> Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Pagination */}
        {meta && meta.last_page > 1 && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 14, justifyContent: 'center' }}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-secondary btn-sm">
              &lsaquo; Sebelumnya
            </button>
            <span style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', padding: '0 8px' }}>
              {page} / {meta.last_page}
            </span>
            <button onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))} disabled={page === meta.last_page} className="btn btn-secondary btn-sm">
              Berikutnya &rsaquo;
            </button>
          </div>
        )}
      </div>

      <AddTransactionDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </AppShell>
  );
}
