'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Printer } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { MonthlyActivity } from '@/components/dashboard/Charts';
import { Segmented } from '@/components/ui/Controls';
import { Column, DataTable, Figures, MemberStatusLabel, PrintHeader } from '@/components/ui/DataDisplay';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { fetchReport, ReportRow, ReportType as ReportTab } from '@/lib/api/reports';
import { CsvValue } from '@/lib/csv';
import { isDebit } from '@/lib/transactionForm';
import { TRANSACTION_TYPE_LABELS } from '@/lib/types';
import { downloadCsv, formatCurrency, formatDate, printWithFileName } from '@/lib/utils';

const TABS: { id: ReportTab; label: string }[] = [
  { id: 'savings', label: 'Simpanan' },
  { id: 'loans', label: 'Pinjaman' },
  { id: 'installments', label: 'Angsuran' },
  { id: 'cash', label: 'Kas' },
  { id: 'members', label: 'Anggota' },
  { id: 'monthly', label: 'Bulanan' },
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

type ReportColumn = Column<ReportRow>;

const money = (header: string, value: (row: ReportRow) => number): ReportColumn => ({
  header,
  numeric: true,
  cell: (r) => (value(r) > 0 ? formatCurrency(value(r)) : '–'),
});

const DATE: ReportColumn = { header: 'Tanggal', cell: (r) => <span className="muted nowrap">{formatDate(r.date)}</span> };
const NOTE: ReportColumn = { header: 'Keterangan', cell: (r) => (r.description ? <span className="muted">{r.description}</span> : '–') };
const PAYER: ReportColumn = { header: 'Anggota', primary: true, cell: (r) => <span className="strong">{r.member_name}</span> };
const NAME: ReportColumn = { header: 'Nama', primary: true, cell: (r) => <span className="strong">{r.name}</span> };
const KIND: ReportColumn = { header: 'Jenis', cell: (r) => TRANSACTION_TYPE_LABELS[r.transaction_type] };
const SIGNED: ReportColumn = {
  header: 'Jumlah',
  numeric: true,
  cell: (r) => {
    const out = isDebit(r.transaction_type);
    return <span className={`strong ${out ? 'out' : ''}`}>{out ? '−' : '+'}{formatCurrency(r.amount)}</span>;
  },
};

const TABLE_COLUMNS: Record<ReportTab, ReportColumn[]> = {
  savings: [DATE, PAYER, KIND, NOTE, SIGNED],
  loans: [
    NAME,
    money('Total pinjaman', (r) => r.total_loans),
    money('Sudah diangsur', (r) => r.total_installments),
    money('Sisa pinjaman', (r) => r.remaining_loan),
    {
      header: 'Status',
      cell: (r) => (r.remaining_loan > 0
        ? <span className="status status-warn">Dalam cicilan</span>
        : <span className="status status-good">Lunas</span>),
    },
  ],
  installments: [DATE, PAYER, NOTE, { header: 'Jumlah', numeric: true, cell: (r) => <span className="strong">{formatCurrency(r.amount)}</span> }],
  cash: [DATE, { ...KIND, primary: true, cell: (r) => <span className="strong">{TRANSACTION_TYPE_LABELS[r.transaction_type]}</span> }, NOTE, SIGNED],
  members: [
    NAME,
    { header: 'No. anggota', cell: (r) => <span className="muted nowrap">{r.member_number}</span> },
    { header: 'Bergabung', cell: (r) => <span className="nowrap">{formatDate(r.join_date)}</span> },
    { header: 'Status', cell: (r) => <MemberStatusLabel status={r.status} /> },
    money('Simpanan', (r) => r.total_savings),
    money('Pinjaman', (r) => r.total_loans),
    money('Sisa pinjaman', (r) => r.remaining_loan),
  ],
  monthly: [
    { header: 'Bulan', primary: true, cell: (r) => <span className="strong nowrap">{r.month}</span> },
    money('Simpanan', (r) => r.savings),
    money('Penarikan', (r) => r.withdrawals),
    money('Pinjaman', (r) => r.loans),
    money('Angsuran', (r) => r.installments),
    money('Infaq', (r) => r.infaq),
    money('Kas masuk', (r) => r.cash_in),
    money('Kas keluar', (r) => r.cash_out),
  ],
};

function summary(tab: ReportTab, meta: Record<string, number>, rows: number): { label: string; value: string | number }[] {
  const rp = (key: string) => formatCurrency(meta[key] || 0);
  switch (tab) {
    case 'savings': return [{ label: 'Total simpanan', value: rp('total') }, { label: 'Jumlah transaksi', value: meta.count || rows }];
    case 'loans': return [
      { label: 'Pinjaman dicairkan', value: rp('total_loans_out') },
      { label: 'Sisa pinjaman', value: rp('total_remaining') },
      { label: 'Jumlah peminjam', value: meta.count || rows },
    ];
    case 'installments': return [{ label: 'Angsuran diterima', value: rp('total') }, { label: 'Jumlah setoran', value: meta.count || rows }];
    case 'cash': return [
      { label: 'Kas masuk', value: rp('total_in') },
      { label: 'Kas keluar', value: rp('total_out') },
      { label: 'Selisih', value: rp('net') },
    ];
    case 'members': return [
      { label: 'Anggota terdaftar', value: meta.total_members || 0 },
      { label: 'Anggota aktif', value: meta.active_members || 0 },
      { label: 'Total simpanan', value: rp('total_savings') },
    ];
    case 'monthly': return [];
  }
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('savings');

  const { data: reportRes, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['reports', activeTab],
    queryFn: () => fetchReport(activeTab),
  });

  const rows = reportRes?.data ?? [];
  const figures = summary(activeTab, reportRes?.meta ?? {}, rows.length);

  const handleExport = () => {
    const columns = EXPORT_COLUMNS[activeTab];
    downloadCsv(
      REPORT_TITLES[activeTab],
      columns.map(([header]) => header),
      rows.map((row) => columns.map(([, value]) => value(row)))
    );
  };

  return (
    <AppShell
      title="Laporan"
      description="Dihitung langsung dari transaksi yang tercatat."
      actions={
        <>
          <button onClick={handleExport} disabled={rows.length === 0} className="btn btn-light">
            <Download size={17} aria-hidden="true" /> Ekspor CSV
          </button>
          <button onClick={() => printWithFileName(REPORT_TITLES[activeTab])} className="btn btn-light">
            <Printer size={17} aria-hidden="true" /> Cetak
          </button>
        </>
      }
    >
      <Segmented label="Jenis laporan" options={TABS} value={activeTab} onChange={setActiveTab} />

      {isLoading ? (
        <div className="panel"><LoadingState label="Memuat laporan" /></div>
      ) : isError ? (
        <div className="panel"><ErrorState title="Laporan gagal dimuat" error={error} onRetry={refetch} /></div>
      ) : (
        <div className="print-area">
          <PrintHeader title={REPORT_TITLES[activeTab]} details={[['Jumlah data', `${rows.length} entri`]]} />
          {figures.length > 0 && <Figures items={figures} />}
          {activeTab === 'monthly' && <MonthlyActivity data={rows} />}
          <div className="panel">
            {rows.length === 0
              ? <EmptyState title="Belum ada data untuk laporan ini">Laporan terisi setelah transaksi terkait dicatat.</EmptyState>
              : <DataTable columns={TABLE_COLUMNS[activeTab]} rows={rows} rowKey={(r, i) => r.id ?? i} />}
          </div>
        </div>
      )}
    </AppShell>
  );
}
