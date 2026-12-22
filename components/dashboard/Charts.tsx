'use client';

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { formatCurrencyCompact } from '@/lib/utils';
import { MonthlyData } from '@/lib/types';

const EMPTY_MONTHLY_DATA: MonthlyData[] = [];

interface TooltipPayload {
  name: string;
  color: string;
  value: number;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'white',
        border: '1px solid var(--color-border)',
        borderRadius: 8,
        padding: '10px 14px',
        boxShadow: 'var(--shadow-dropdown)',
        fontSize: 12,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--color-text)' }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
          <span style={{ color: 'var(--color-text-secondary)' }}>{p.name}:</span>
          <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{formatCurrencyCompact(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function CashFlowChart({ data = EMPTY_MONTHLY_DATA }: { data?: MonthlyData[] }) {
  const chartData = useMemo(() => data.map((d) => ({
    month: d.month,
    'Kas Masuk': (d.savings || 0) + (d.installments || 0) + (d.infaq || 0) + (d.cashIn || d.cash_in || 0),
    'Kas Keluar': (d.loans || 0) + (d.withdrawals || 0) + (d.cashOut || d.cash_out || 0),
  })), [data]);

  return (
    <div className="card" style={{ padding: '20px', height: 280 }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--color-text)' }}>Arus Kas</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>6 bulan terakhir</div>
      </div>
      <ResponsiveContainer width="100%" height={195}>
        <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={(v) => formatCurrencyCompact(v)} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="Kas Masuk" stroke="#10B981" strokeWidth={1.5} fill="url(#colorIn)" />
          <Area type="monotone" dataKey="Kas Keluar" stroke="#EF4444" strokeWidth={1.5} fill="url(#colorOut)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SavingsLoansChart({ data = EMPTY_MONTHLY_DATA }: { data?: MonthlyData[] }) {
  const chartData = useMemo(() => data.map((d) => ({
    month: d.month,
    Simpanan: d.savings || 0,
    Pinjaman: d.loans || 0,
    Angsuran: d.installments || 0,
  })), [data]);

  return (
    <div className="card" style={{ padding: '20px', height: 280 }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--color-text)' }}>Simpanan & Pinjaman</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>Perbandingan bulanan</div>
      </div>
      <ResponsiveContainer width="100%" height={195}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={8} barGap={3}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={(v) => formatCurrencyCompact(v)} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 8 }} />
          <Bar dataKey="Simpanan" fill="#10B981" radius={[3,3,0,0]} />
          <Bar dataKey="Pinjaman" fill="#F59E0B" radius={[3,3,0,0]} />
          <Bar dataKey="Angsuran" fill="#2563EB" radius={[3,3,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
