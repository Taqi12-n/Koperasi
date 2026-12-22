'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import CashHero from '@/components/dashboard/CashHero';
import { CashFlowChart, MonthlyActivity } from '@/components/dashboard/Charts';
import TransactionTable from '@/components/transactions/TransactionTable';
import { Figures } from '@/components/ui/DataDisplay';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { fetchDashboardData } from '@/lib/api/dashboard';
import { formatCurrency } from '@/lib/utils';

export default function DashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardData,
  });
  const stats = data?.stats;

  return (
    <AppShell hero={<CashHero stats={stats} installments={data?.upcoming_installments} />}>
      {isLoading ? (
        <div className="panel"><LoadingState label="Memuat dashboard" /></div>
      ) : !data || !stats ? (
        <div className="panel"><ErrorState title="Dashboard gagal dimuat" error={error} onRetry={refetch} /></div>
      ) : (
        <>
          <div className="bento">
            <Figures
              className="figures-2"
              items={[
                { label: 'Simpanan anggota', value: formatCurrency(stats.total_savings ?? 0), note: 'Setelah penarikan' },
                { label: 'Pinjaman dicairkan', value: formatCurrency(stats.total_loans_out ?? 0), note: 'Sejak awal' },
                { label: 'Angsuran diterima', value: formatCurrency(stats.total_installments_received ?? 0), note: 'Sejak awal' },
                { label: 'Infaq terkumpul', value: formatCurrency(stats.total_infaq ?? 0), note: 'Termasuk dalam kas' },
                { label: 'Anggota aktif', value: stats.active_members ?? 0, note: `Dari ${stats.total_members ?? 0} terdaftar` },
              ]}
            />
            <CashFlowChart data={data.monthly_data} />
          </div>

          <MonthlyActivity data={data.monthly_data} />

          <section className="panel">
            <div className="panel-head">
              <h2>Transaksi terbaru</h2>
              {data.recent_transactions.length > 0 && <Link href="/transactions" className="text-link">Lihat semua</Link>}
            </div>
            {data.recent_transactions.length === 0
              ? <EmptyState title="Belum ada transaksi">Pilih “Catat transaksi” di bagian atas untuk memasukkan yang pertama.</EmptyState>
              : <TransactionTable transactions={data.recent_transactions} />}
          </section>
        </>
      )}
    </AppShell>
  );
}
