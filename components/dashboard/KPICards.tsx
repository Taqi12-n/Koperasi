'use client';

import {
  Users,
  TrendingUp,
  CreditCard,
  Wallet,
  ArrowDownCircle,
  DollarSign,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { DashboardStats } from '@/lib/types';

interface KPICardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  color?: string;
  isCurrency?: boolean;
}

function KPICard({ label, value, sub, icon, color = 'var(--color-primary)', isCurrency }: KPICardProps) {
  return (
    <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: color + '14',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
          }}
        >
          {icon}
        </div>
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ fontSize: isCurrency ? '1.3rem' : '1.6rem' }}>
        {isCurrency ? formatCurrency(Number(value)) : value}
      </div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

export default function KPICards({ stats }: { stats?: DashboardStats }) {
  if (!stats) return null;

  return (
    <div
      className="stat-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 14,
      }}
    >
      <KPICard
        label="Total Anggota"
        value={stats.totalMembers ?? stats.total_members ?? 0}
        sub={`${stats.activeMembers ?? stats.active_members ?? 0} aktif`}
        icon={<Users size={16} />}
        color="var(--color-primary)"
      />
      <KPICard
        label="Total Simpanan"
        value={stats.totalSavings ?? stats.total_savings ?? 0}
        isCurrency
        icon={<TrendingUp size={16} />}
        color="var(--color-secondary)"
      />
      <KPICard
        label="Total Pinjaman Keluar"
        value={stats.totalLoansOut ?? stats.total_loans_out ?? 0}
        isCurrency
        icon={<CreditCard size={16} />}
        color="var(--color-warning)"
      />
      <KPICard
        label="Total Angsuran Masuk"
        value={stats.totalInstallmentsReceived ?? stats.total_installments_received ?? 0}
        isCurrency
        icon={<ArrowDownCircle size={16} />}
        color="var(--color-primary)"
      />
      <KPICard
        label="Sisa Pinjaman"
        value={stats.remainingLoanBalance ?? stats.remaining_loan_balance ?? 0}
        isCurrency
        sub="Pinjaman belum terlunasi"
        icon={<DollarSign size={16} />}
        color="var(--color-danger)"
      />
      <KPICard
        label="Kas Koperasi"
        value={stats.cooperativeCash ?? stats.cooperative_cash ?? 0}
        isCurrency
        sub={`Termasuk infaq ${formatCurrency(stats.total_infaq ?? 0)}`}
        icon={<Wallet size={16} />}
        color="var(--color-secondary)"
      />
    </div>
  );
}
