'use client';

import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Download, Printer } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import TransactionTypeSelect from '@/components/transactions/TransactionTypeSelect';
import { SearchInput } from '@/components/ui/Controls';
import { Column, DataTable, Figures, PrintHeader } from '@/components/ui/DataDisplay';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { fetchLedger } from '@/lib/api/ledger';
import { fetchMemberOptions, MemberOption } from '@/lib/api/members';
import { LedgerEntry, TRANSACTION_TYPE_LABELS } from '@/lib/types';
import { downloadCsv, formatCurrency, formatDate, printWithFileName } from '@/lib/utils';

const EMPTY_MEMBERS: MemberOption[] = [];

const COLUMNS: Column<LedgerEntry>[] = [
  { header: 'Tanggal', cell: (e) => <span className="muted nowrap">{formatDate(e.date)}</span> },
  { header: 'Jenis', primary: true, cell: (e) => <span className="strong">{TRANSACTION_TYPE_LABELS[e.transaction_type || e.type]}</span> },
  { header: 'Anggota', cell: (e) => e.member_name || e.memberName },
  { header: 'Keterangan', cell: (e) => (e.description ? <span className="muted">{e.description}</span> : '–') },
  { header: 'Kredit (+)', numeric: true, cell: (e) => (e.credit > 0 ? formatCurrency(e.credit) : '–') },
  { header: 'Debit (−)', numeric: true, cell: (e) => (e.debit > 0 ? <span className="out">{formatCurrency(e.debit)}</span> : '–') },
  { header: 'Saldo kas', numeric: true, cell: (e) => <span className="strong">{formatCurrency(e.balance)}</span> },
];

export default function LedgerPage() {
  const [search, setSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data: ledgerRes, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['ledger', search, memberFilter, typeFilter, dateFrom, dateTo],
    queryFn: () => fetchLedger({ search, member_id: memberFilter, type: typeFilter, date_from: dateFrom, date_to: dateTo }),
    placeholderData: keepPreviousData,
  });

  const { data: members = EMPTY_MEMBERS } = useQuery({
    queryKey: ['members', 'options'],
    queryFn: fetchMemberOptions,
  });

  const entries = ledgerRes?.data ?? [];
  const meta = ledgerRes?.meta;
  const filtered = Boolean(search || dateFrom || dateTo) || memberFilter !== 'all' || typeFilter !== 'all';
  const selectedMemberLabel =
    memberFilter === 'all'
      ? 'Semua anggota'
      : memberFilter === 'cash'
        ? 'Koperasi (kas)'
        : members.find((member) => String(member.id) === memberFilter)?.name || 'Anggota terpilih';

  const handlePrint = () => {
    printWithFileName('Buku Kas');
  };

  const handleExport = () => {
    downloadCsv(
      'Buku Kas',
      ['Tanggal', 'Anggota', 'Jenis', 'Keterangan', 'Kredit', 'Debit', 'Saldo Kas'],
      entries.map((entry) => [
        entry.date,
        entry.member_name || entry.memberName,
        TRANSACTION_TYPE_LABELS[entry.transaction_type || entry.type],
        entry.description,
        entry.credit,
        entry.debit,
        entry.balance,
      ])
    );
  };

  return (
    <AppShell
      title="Buku kas"
      description="Tersusun otomatis dari semua transaksi."
      actions={
        <>
          <button onClick={handleExport} disabled={entries.length === 0} className="btn btn-light">
            <Download size={17} aria-hidden="true" /> Ekspor CSV
          </button>
          <button onClick={handlePrint} className="btn btn-light">
            <Printer size={17} aria-hidden="true" /> Cetak
          </button>
        </>
      }
    >
      <div className="filters no-print">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari anggota atau keterangan" />
        <select className="input select" aria-label="Anggota" value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
          <option value="all">Semua anggota</option>
          <option value="cash">Koperasi (kas)</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        <TransactionTypeSelect allLabel="Semua jenis" aria-label="Jenis transaksi" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} />
        <div className="date-range">
          <input type="date" className="input" value={dateFrom} max={dateTo || undefined} onChange={(e) => setDateFrom(e.target.value)} aria-label="Dari tanggal" />
          <span className="muted">s.d.</span>
          <input type="date" className="input" value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)} aria-label="Sampai tanggal" />
        </div>
      </div>

      <div className="print-area">
        <PrintHeader
          title="Buku Kas"
          details={[
            ['Anggota', selectedMemberLabel],
            ['Periode', `${dateFrom ? formatDate(dateFrom) : 'Awal'} s.d. ${dateTo ? formatDate(dateTo) : 'sekarang'}`],
            ['Pencarian', search || '-'],
            ['Jumlah entri', meta?.total_entries ?? entries.length],
          ]}
        />

        {meta && (
          <Figures
            items={[
              { label: 'Total kredit', value: formatCurrency(meta.total_credit) },
              { label: 'Total debit', value: formatCurrency(meta.total_debit) },
              { label: 'Saldo kas akhir', value: formatCurrency(meta.final_balance) },
            ]}
          />
        )}

        <div className="panel">
          {isLoading ? (
            <LoadingState label="Memuat buku kas" />
          ) : isError ? (
            <ErrorState title="Buku kas gagal dimuat" error={error} onRetry={refetch} />
          ) : entries.length === 0 ? (
            filtered
              ? <EmptyState title="Tidak ada entri yang cocok">Longgarkan tanggal atau filter lainnya.</EmptyState>
              : <EmptyState title="Buku kas masih kosong">Entri muncul di sini setelah transaksi pertama dicatat.</EmptyState>
          ) : (
            <DataTable columns={COLUMNS} rows={entries} rowKey={(e) => e.id} />
          )}
        </div>
        <p className="muted" style={{ textAlign: 'center' }}>{meta?.total_entries ?? entries.length} entri</p>
      </div>
    </AppShell>
  );
}
