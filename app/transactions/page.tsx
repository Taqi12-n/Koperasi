'use client';

import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import TransactionTable from '@/components/transactions/TransactionTable';
import TransactionTypeSelect from '@/components/transactions/TransactionTypeSelect';
import { Pager, SearchInput } from '@/components/ui/Controls';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { toast } from '@/components/ui/ToastProvider';
import { deleteTransaction, fetchTransactions } from '@/lib/api/transactions';

export default function TransactionsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['transactions', search, typeFilter, page],
    queryFn: () => fetchTransactions({ search, type: typeFilter, page }),
    placeholderData: keepPreviousData,
  });

  const transactions = res?.data ?? [];
  const total = res?.meta?.total ?? transactions.length;
  const filtered = Boolean(search) || typeFilter !== 'all';

  const deleteMut = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['memberDetail'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      toast('Transaksi dihapus', 'success');
      if (transactions.length === 1 && page > 1) setPage(page - 1);
    },
    onError: (err: Error) => {
      toast(err.message || 'Transaksi gagal dihapus', 'error');
    },
  });

  return (
    <AppShell title="Transaksi" description={res && (filtered ? `${total} transaksi cocok` : `${total} transaksi tercatat`)}>
      <div className="filters">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Cari transaksi" />
        <TransactionTypeSelect
          allLabel="Semua jenis"
          aria-label="Jenis transaksi"
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
        />
      </div>

      <div className="panel">
        {isLoading ? (
          <LoadingState label="Memuat transaksi" />
        ) : isError ? (
          <ErrorState title="Transaksi gagal dimuat" error={error} onRetry={refetch} />
        ) : transactions.length === 0 ? (
          filtered
            ? <EmptyState title="Tidak ada transaksi yang cocok">Ubah kata pencarian atau pilih jenis lain.</EmptyState>
            : <EmptyState title="Belum ada transaksi">Pilih “Catat transaksi” di bagian atas untuk memasukkan yang pertama.</EmptyState>
        ) : (
          <TransactionTable
            transactions={transactions}
            onDelete={(id) => deleteMut.mutate(id)}
            deletingId={deleteMut.isPending ? String(deleteMut.variables) : undefined}
          />
        )}
      </div>

      <Pager page={page} lastPage={res?.meta?.last_page ?? 1} onChange={setPage} />
    </AppShell>
  );
}
