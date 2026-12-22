'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import { fetchReport, ReportRow, ReportType as ReportTab } from '@/lib/api/reports';
import { CsvValue } from '@/lib/csv';
import { isDebit } from '@/lib/transactionForm';
import { TRANSACTION_TYPE_LABELS } from '@/lib/types';
import { downloadCsv, formatCurrency, formatDate, formatPrintTimestamp, printWithFileName } from '@/lib/utils';
import {
  BarChart3,
  Download,
  Printer,
  TrendingUp,
  CreditCard,
  Users,
  DollarSign,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrencyCompact } from '@/lib/utils';

const TABS: { id: ReportTab; label: string; icon: React.ReactNode }[] = [
  { id: 'savings', label: 'Simpanan', icon: <TrendingUp size={13} /> },
  { id: 'loans', label: 'Pinjaman', icon: <CreditCard size={13} /> },
  { id: 'installments', label: 'Angsuran', icon: <DollarSign size={13} /> },
  { id: 'cash', label: 'Kas', icon: <DollarSign size={13} /> },
  { id: 'members', label: 'Anggota', icon: <Users size={13} /> },
  { id: 'monthly', label: 'Bulanan', icon: <BarChart3 size={13} /> },
];

const REPORT_TITLES: Record<ReportTab, string> = {
  savings: 'Laporan Simpanan',
  loans: 'Laporan Pinjaman',
  installments: 'Laporan Angsuran',
  cash: 'Laporan Kas',
  members: 'Laporan Anggota',
  monthly: 'Laporan Bulanan',
};

const signedAmount = (row: ReportRow) => (isDebit(row.transaction_type) ? -row.amount : row.amount);

const EXPORT_COLUMNS: Record<ReportTab, [string, (row: ReportRow) => CsvValue][]> = {
  savings: [
    ['Tanggal', (r) => r.date], ['Anggota', (r) => r.member_name], ['Jenis', (r) => TRANSACTION_TYPE_LABELS[r.transaction_type]],
    ['Keterangan', (r) => r.description], ['Jumlah', signedAmount],
  ],
  loans: [
    ['No. Anggota', (r) => r.member_number], ['Anggota', (r) => r.name], ['Total Pinjaman', (r) => r.total_loans],
    ['Total Angsuran', (r) => r.total_installments], ['Sisa Pinjaman', (r) => r.remaining_loan],
  ],
  installments: [
    ['Tanggal', (r) => r.date], ['Anggota', (r) => r.member_name], ['Keterangan', (r) => r.description], ['Jumlah', (r) => r.amount],
  ],
  cash: [
    ['Tanggal', (r) => r.date], ['Jenis', (r) => TRANSACTION_TYPE_LABELS[r.transaction_type]],
    ['Keterangan', (r) => r.description], ['Jumlah', signedAmount],
  ],
  members: [
    ['No. Anggota', (r) => r.member_number], ['Nama', (r) => r.name], ['Bergabung', (r) => r.join_date],
    ['Status', (r) => (r.status === 'active' ? 'Aktif' : 'Tidak Aktif')], ['Simpanan', (r) => r.total_savings],
    ['Pinjaman', (r) => r.total_loans], ['Sisa Pinjaman', (r) => r.remaining_loan],
  ],
  monthly: [
    ['Bulan', (r) => r.month], ['Simpanan', (r) => r.savings], ['Penarikan', (r) => r.withdrawals], ['Pinjaman', (r) => r.loans],
    ['Angsuran', (r) => r.installments], ['Infaq', (r) => r.infaq], ['Kas Masuk', (r) => r.cash_in], ['Kas Keluar', (r) => r.cash_out],
  ],
};

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('savings');

  const { data: reportRes, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['reports', activeTab],
    queryFn: () => fetchReport(activeTab),
  });

  const handlePrint = () => printWithFileName(REPORT_TITLES[activeTab]);

  const reportData = reportRes?.data || [];
  const handleExport = () => {
    const columns = EXPORT_COLUMNS[activeTab];
    downloadCsv(
      REPORT_TITLES[activeTab],
      columns.map(([header]) => header),
      reportData.map((row) => columns.map(([, value]) => value(row)))
    );
  };
  const meta = reportRes?.meta || {};
  const printedAt = formatPrintTimestamp();

  const renderSavingsReport = () => (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Total Simpanan</div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{formatCurrency(meta.total || 0)}</div>
        </div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Jumlah Transaksi</div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{meta.count || reportData.length}</div>
        </div>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Anggota</th>
              <th>Jenis Simpanan</th>
              <th>Keterangan</th>
              <th className="numeric">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {reportData.map((tx) => (
              <tr key={tx.id}>
                <td style={{ color: 'var(--color-text-secondary)' }}>{formatDate(tx.date)}</td>
                <td style={{ fontWeight: 500 }}>{tx.member_name}</td>
                <td><span className={`badge ${isDebit(tx.transaction_type) ? 'badge-red' : 'badge-green'}`}>{TRANSACTION_TYPE_LABELS[tx.transaction_type]}</span></td>
                <td style={{ color: 'var(--color-text-secondary)' }}>{tx.description || '—'}</td>
                <td className="numeric" style={{ fontWeight: 600, color: isDebit(tx.transaction_type) ? 'var(--color-danger)' : 'var(--color-secondary)' }}>{isDebit(tx.transaction_type) ? '-' : ''}{formatCurrency(tx.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderLoansReport = () => (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Total Pinjaman Keluar</div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{formatCurrency(meta.total_loans_out || 0)}</div>
        </div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Jumlah Peminjam</div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{meta.count || reportData.length}</div>
        </div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Total Sisa Pinjaman</div>
          <div className="stat-value" style={{ fontSize: '1.4rem', color: 'var(--color-danger)' }}>
            {formatCurrency(meta.total_remaining || 0)}
          </div>
        </div>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Anggota</th>
              <th className="numeric">Total Pinjaman</th>
              <th className="numeric">Total Angsuran</th>
              <th className="numeric">Sisa Pinjaman</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {reportData.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td className="numeric" style={{ fontWeight: 600, color: 'var(--color-warning)' }}>{formatCurrency(s.total_loans)}</td>
                <td className="numeric" style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{formatCurrency(s.total_installments)}</td>
                <td className="numeric" style={{ fontWeight: 600, color: s.remaining_loan > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                  {s.remaining_loan > 0 ? formatCurrency(s.remaining_loan) : '—'}
                </td>
                <td>
                  <span className={`badge ${s.remaining_loan === 0 ? 'badge-green' : 'badge-orange'}`}>
                    {s.remaining_loan === 0 ? 'Lunas' : 'Dalam Cicilan'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderInstallmentsReport = () => (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Total Angsuran Diterima</div>
          <div className="stat-value" style={{ fontSize: '1.4rem', color: 'var(--color-primary)' }}>{formatCurrency(meta.total || 0)}</div>
        </div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Jumlah Setoran Angsuran</div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{meta.count || reportData.length}</div>
        </div>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr><th>Tanggal</th><th>Anggota</th><th>Keterangan</th><th className="numeric">Jumlah</th></tr>
          </thead>
          <tbody>
            {reportData.map((tx) => (
              <tr key={tx.id}>
                <td style={{ color: 'var(--color-text-secondary)' }}>{formatDate(tx.date)}</td>
                <td style={{ fontWeight: 500 }}>{tx.member_name}</td>
                <td style={{ color: 'var(--color-text-secondary)' }}>{tx.description || '—'}</td>
                <td className="numeric" style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{formatCurrency(tx.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderCashReport = () => (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Total Kas Masuk</div>
          <div className="stat-value" style={{ fontSize: '1.4rem', color: 'var(--color-secondary)' }}>{formatCurrency(meta.total_in || 0)}</div>
        </div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Total Kas Keluar</div>
          <div className="stat-value" style={{ fontSize: '1.4rem', color: 'var(--color-danger)' }}>{formatCurrency(meta.total_out || 0)}</div>
        </div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}>
          <div className="stat-label">Selisih Kas</div>
          <div className="stat-value" style={{ fontSize: '1.4rem', color: (meta.net || 0) >= 0 ? 'var(--color-secondary)' : 'var(--color-danger)' }}>{formatCurrency(meta.net || 0)}</div>
        </div>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th className="numeric">Jumlah</th></tr></thead>
          <tbody>
            {reportData.map((tx) => (
              <tr key={tx.id}>
                <td style={{ color: 'var(--color-text-secondary)' }}>{formatDate(tx.date)}</td>
                <td><span className={`badge ${isDebit(tx.transaction_type) ? 'badge-red' : 'badge-green'}`}>{TRANSACTION_TYPE_LABELS[tx.transaction_type]}</span></td>
                <td style={{ color: 'var(--color-text-secondary)' }}>{tx.description || '—'}</td>
                <td className="numeric" style={{ fontWeight: 600, color: isDebit(tx.transaction_type) ? 'var(--color-danger)' : 'var(--color-secondary)' }}>{formatCurrency(tx.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMembersReport = () => (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="stat-card" style={{ flex: '1 1 150px' }}><div className="stat-label">Total Anggota</div><div className="stat-value" style={{ fontSize: '1.4rem' }}>{meta.total_members || 0}</div></div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}><div className="stat-label">Anggota Aktif</div><div className="stat-value" style={{ fontSize: '1.4rem', color: 'var(--color-secondary)' }}>{meta.active_members || 0}</div></div>
        <div className="stat-card" style={{ flex: '1 1 150px' }}><div className="stat-label">Total Simpanan</div><div className="stat-value" style={{ fontSize: '1.3rem' }}>{formatCurrency(meta.total_savings || 0)}</div></div>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead><tr><th>No. Anggota</th><th>Nama</th><th>Bergabung</th><th>Status</th><th className="numeric">Simpanan</th><th className="numeric">Pinjaman</th><th className="numeric">Sisa Pinjaman</th></tr></thead>
          <tbody>
            {reportData.map((s) => (
              <tr key={s.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 12.5, color: 'var(--color-text-secondary)' }}>{s.member_number}</td>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td style={{ color: 'var(--color-text-secondary)' }}>{formatDate(s.join_date)}</td>
                <td><span className={`badge ${s.status === 'active' ? 'badge-green' : 'badge-gray'}`}>{s.status === 'active' ? 'Aktif' : 'Tidak Aktif'}</span></td>
                <td className="numeric" style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>{formatCurrency(s.total_savings)}</td>
                <td className="numeric" style={{ fontWeight: 600, color: 'var(--color-warning)' }}>{s.total_loans > 0 ? formatCurrency(s.total_loans) : '—'}</td>
                <td className="numeric" style={{ fontWeight: 600, color: s.remaining_loan > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>{s.remaining_loan > 0 ? formatCurrency(s.remaining_loan) : 'Lunas'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMonthlyReport = () => {
    const chartData = reportData.map((d) => ({
      month: d.month,
      Simpanan: d.savings || 0,
      Pinjaman: d.loans || 0,
      Angsuran: d.installments || 0,
    }));
    return (
      <div>
        <div className="card" style={{ padding: '20px', marginBottom: 20, height: 300 }}>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 16 }}>Grafik Aktivitas Bulanan (12 Bulan)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ left: -20 }} barSize={10} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={(v) => formatCurrencyCompact(v)} />
              <Tooltip formatter={(v) => formatCurrency(Number(v || 0))} />
              <Legend wrapperStyle={{ fontSize: 11.5 }} />
              <Bar dataKey="Simpanan" fill="#10B981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Pinjaman" fill="#F59E0B" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Angsuran" fill="#2563EB" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>Bulan</th><th className="numeric">Simpanan</th><th className="numeric">Pinjaman</th><th className="numeric">Angsuran</th><th className="numeric">Penarikan</th><th className="numeric">Infaq</th><th className="numeric">Kas Masuk</th><th className="numeric">Kas Keluar</th></tr></thead>
            <tbody>
              {reportData.map((d, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{d.month}</td>
                  <td className="numeric" style={{ color: 'var(--color-secondary)', fontWeight: d.savings > 0 ? 600 : 400 }}>{d.savings > 0 ? formatCurrency(d.savings) : '—'}</td>
                  <td className="numeric" style={{ color: 'var(--color-warning)', fontWeight: d.loans > 0 ? 600 : 400 }}>{d.loans > 0 ? formatCurrency(d.loans) : '—'}</td>
                  <td className="numeric" style={{ color: 'var(--color-primary)', fontWeight: d.installments > 0 ? 600 : 400 }}>{d.installments > 0 ? formatCurrency(d.installments) : '—'}</td>
                  <td className="numeric" style={{ color: 'var(--color-danger)' }}>{d.withdrawals > 0 ? formatCurrency(d.withdrawals) : '—'}</td>
                <td className="numeric" style={{ color: 'var(--color-infaq)' }}>{d.infaq > 0 ? formatCurrency(d.infaq) : '—'}</td>
                <td className="numeric" style={{ color: 'var(--color-secondary)' }}>{d.cash_in > 0 ? formatCurrency(d.cash_in) : '—'}</td>
                  <td className="numeric" style={{ color: 'var(--color-danger)' }}>{d.cash_out > 0 ? formatCurrency(d.cash_out) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const tabContent: Record<ReportTab, React.ReactNode> = {
    savings: renderSavingsReport(),
    loans: renderLoansReport(),
    installments: renderInstallmentsReport(),
    cash: renderCashReport(),
    members: renderMembersReport(),
    monthly: renderMonthlyReport(),
  };

  return (
    <AppShell>
      <div style={{ padding: 'clamp(16px, 4vw, 32px)', maxWidth: 1400, margin: '0 auto', width: '100%' }} className="animate-fade-in">
        <div className="page-header no-print">
          <div>
            <h1 className="page-title">Laporan</h1>
            <div className="page-subtitle">Laporan digenerate otomatis dari REST API backend</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleExport} disabled={reportData.length === 0} className="btn btn-secondary">
              <Download size={14} /> Ekspor Excel (CSV)
            </button>
            <button onClick={handlePrint} className="btn btn-secondary">
              <Printer size={14} /> Cetak Laporan
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="no-print" style={{ display: 'flex', gap: 4, marginBottom: 20, overflowX: 'auto', borderBottom: '1px solid var(--color-border)', paddingBottom: 0 }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="btn btn-ghost"
              style={{
                borderBottom: activeTab === tab.id ? '2px solid var(--color-primary)' : '2px solid transparent',
                borderRadius: 0,
                color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontWeight: activeTab === tab.id ? 600 : 400,
                padding: '8px 14px',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {isLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Memuat laporan...
          </div>
        ) : isError ? (
          <div className="empty-state">
            <div style={{ color: 'var(--color-danger)', fontWeight: 600, marginBottom: 8 }}>Gagal memuat laporan</div>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16 }}>{(error as Error)?.message}</div>
            <button onClick={() => refetch()} className="btn btn-secondary btn-sm" style={{ margin: '0 auto' }}>
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        ) : (
          <div className="animate-fade-in print-area">
            <div className="print-only print-header">
              <div className="print-kicker">Koperasi Simpan</div>
              <div className="print-title">{REPORT_TITLES[activeTab]}</div>
              <div className="print-meta">
                <div><strong>Dicetak:</strong> {printedAt}</div>
                <div><strong>Jumlah data:</strong> {reportData.length} entri</div>
                <div><strong>Sumber:</strong> REST API backend</div>
                <div><strong>Format file:</strong> PDF</div>
              </div>
            </div>
            {tabContent[activeTab]}
          </div>
        )}
      </div>
    </AppShell>
  );
}
