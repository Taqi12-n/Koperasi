'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import KPICards from '@/components/dashboard/KPICards';
import { CashFlowChart, SavingsLoansChart } from '@/components/dashboard/Charts';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import UpcomingInstallments from '@/components/dashboard/UpcomingInstallments';
import AddTransactionDialog from '@/components/transactions/AddTransactionDialog';
import { fetchDashboardData } from '@/lib/api/dashboard';
import { Plus, Calendar, RefreshCw } from 'lucide-react';

export default function DashboardPage() {
  const [txDialogOpen, setTxDialogOpen] = useState(false);
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardData,
  });

  return (
    <AppShell>
      <div style={{ padding: 'clamp(16px, 4vw, 32px) clamp(16px, 4vw, 32px)', maxWidth: 1400, margin: '0 auto', width: '100%' }} className="animate-fade-in">
        {/* Page Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <div className="page-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={12} style={{ color: 'var(--color-text-muted)' }} />
              {today}
            </div>
          </div>
          <button
            onClick={() => setTxDialogOpen(true)}
            className="btn btn-primary"
          >
            <Plus size={15} />
            Tambah Transaksi
          </button>
        </div>

        {isLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Memuat data dashboard...
          </div>
        ) : isError ? (
          <div className="card" style={{ padding: 30, textAlign: 'center' }}>
            <div style={{ color: 'var(--color-danger)', fontWeight: 600, marginBottom: 8 }}>
              Gagal memuat data dashboard
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16 }}>
              {(error as Error)?.message || 'Pastikan Laravel backend berjalan'}
            </div>
            <button onClick={() => refetch()} className="btn btn-secondary btn-sm" style={{ margin: '0 auto' }}>
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div style={{ marginBottom: 20 }}>
              <KPICards stats={data?.stats} />
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 20 }}>
              <CashFlowChart data={data?.monthly_data} />
              <SavingsLoansChart data={data?.monthly_data} />
            </div>

            <UpcomingInstallments items={data?.upcoming_installments} />

            {/* Recent Transactions */}
            <RecentTransactions transactions={data?.recent_transactions} />
          </>
        )}
      </div>

      <AddTransactionDialog
        open={txDialogOpen}
        onClose={() => setTxDialogOpen(false)}
      />
    </AppShell>
  );
}
