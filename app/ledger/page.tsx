'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import { fetchLedger } from '@/lib/api/ledger';
import { fetchMemberOptions, MemberOption } from '@/lib/api/members';
import { downloadCsv, formatCurrency, formatDate, formatPrintTimestamp, printWithFileName } from '@/lib/utils';
import { LedgerEntry, TRANSACTION_TYPE_GROUPS, TRANSACTION_TYPE_LABELS, TransactionType } from '@/lib/types';
import { BookOpen, Download, Search, Printer, RefreshCw } from 'lucide-react';

const EMPTY_MEMBERS: MemberOption[] = [];

export default function LedgerPage() {
  const [search, setSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data: ledgerRes, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['ledger', search, memberFilter, typeFilter, dateFrom, dateTo],
    queryFn: () => fetchLedger({ search, member_id: memberFilter, type: typeFilter, date_from: dateFrom, date_to: dateTo }),
  });

  const { data: members = EMPTY_MEMBERS } = useQuery({
    queryKey: ['members', 'options'],
    queryFn: fetchMemberOptions,
  });

  const entries = ledgerRes?.data || [];
  const meta = ledgerRes?.meta;
  const selectedMemberLabel =
    memberFilter === 'all'
      ? 'Semua Anggota'
      : memberFilter === 'cash'
        ? 'Koperasi (Kas)'
        : members.find((member) => String(member.id) === memberFilter)?.name || 'Anggota Terpilih';
  const printedAt = formatPrintTimestamp();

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
    <AppShell>
      <div style={{ padding: 'clamp(16px, 4vw, 32px)', maxWidth: 1400, margin: '0 auto', width: '100%' }} className="animate-fade-in">
        {/* Header */}
        <div className="page-header no-print">
          <div>
            <h1 className="page-title">Buku Kas</h1>
            <div className="page-subtitle">Dibuat otomatis dari seluruh transaksi • Hanya baca</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleExport} disabled={entries.length === 0} className="btn btn-secondary">
              <Download size={14} />
              Ekspor Excel (CSV)
            </button>
            <button onClick={handlePrint} className="btn btn-secondary">
              <Printer size={14} />
              Cetak
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="no-print" style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: 300 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input className="input" style={{ paddingLeft: 32 }} placeholder="Cari anggota atau keterangan..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input select" style={{ width: 200 }} value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
            <option value="all">Semua Anggota</option>
            <option value="cash">Koperasi (Kas)</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <select className="input select" style={{ width: 200 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Jenis transaksi">
            <option value="all">Semua Jenis</option>
            {TRANSACTION_TYPE_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.types.map((type) => (
                  <option key={type} value={type}>{TRANSACTION_TYPE_LABELS[type]}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <input type="date" className="input" style={{ width: 150 }} value={dateFrom} max={dateTo || undefined} onChange={(e) => setDateFrom(e.target.value)} aria-label="Dari tanggal" />
          <input type="date" className="input" style={{ width: 150 }} value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)} aria-label="Sampai tanggal" />
        </div>

        <div className="print-area">
          <div className="print-only print-header">
            <div className="print-kicker">Koperasi Simpan</div>
            <div className="print-title">Buku Kas</div>
            <div className="print-meta">
              <div><strong>Dicetak:</strong> {printedAt}</div>
              <div><strong>Anggota:</strong> {selectedMemberLabel}</div>
              <div><strong>Periode:</strong> {dateFrom ? formatDate(dateFrom) : 'Awal'} s.d. {dateTo ? formatDate(dateTo) : 'sekarang'}</div>
              <div><strong>Pencarian:</strong> {search || '-'}</div>
              <div><strong>Jumlah entri:</strong> {meta?.total_entries ?? entries.length}</div>
            </div>
          </div>

          {/* Summary row */}
          {meta && (
            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <div className="card" style={{ padding: '12px 18px', display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Total Kredit</span>
                <span style={{ fontWeight: 700, color: 'var(--color-secondary)', fontSize: 14 }}>
                  {formatCurrency(meta.total_credit)}
                </span>
              </div>
              <div className="card" style={{ padding: '12px 18px', display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Total Debit</span>
                <span style={{ fontWeight: 700, color: 'var(--color-danger)', fontSize: 14 }}>
                  {formatCurrency(meta.total_debit)}
                </span>
              </div>
              <div className="card" style={{ padding: '12px 18px', display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Saldo Kas Akhir</span>
                <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: 14 }}>
                  {formatCurrency(meta.final_balance)}
                </span>
              </div>
            </div>
          )}

          {/* Ledger Table */}
          <div className="card" style={{ overflowX: 'auto' }}>
          {isLoading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
              Memuat buku kas...
            </div>
          ) : isError ? (
            <div className="empty-state">
              <div style={{ color: 'var(--color-danger)', fontWeight: 600, marginBottom: 8 }}>Gagal memuat buku kas</div>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16 }}>{(error as Error)?.message}</div>
              <button onClick={() => refetch()} className="btn btn-secondary btn-sm no-print" style={{ margin: '0 auto' }}>
                <RefreshCw size={14} /> Coba Lagi
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={40} style={{ margin: '0 auto 12px', color: 'var(--color-text-muted)', display: 'block' }} />
              <div className="empty-state-title">Buku kas kosong</div>
              <div className="empty-state-desc">Tambahkan transaksi untuk mulai membuat buku kas</div>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Anggota</th>
                  <th>Keterangan</th>
                  <th className="numeric" style={{ color: 'var(--color-secondary)' }}>Kredit (+)</th>
                  <th className="numeric" style={{ color: 'var(--color-danger)' }}>Debit (-)</th>
                  <th className="numeric">Saldo Kas</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry: LedgerEntry) => {
                  const type = entry.transaction_type || entry.type;
                  const memberName = entry.member_name || entry.memberName;
                  return (
                    <tr key={entry.id}>
                      <td style={{ color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>{formatDate(entry.date)}</td>
                      <td style={{ fontWeight: 500 }}>{memberName}</td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {entry.description}
                          <span className="badge badge-gray" style={{ fontSize: 10.5 }}>
                            {TRANSACTION_TYPE_LABELS[type as TransactionType] || type}
                          </span>
                        </div>
                      </td>
                      <td className="numeric" style={{ fontWeight: 600, color: entry.credit > 0 ? 'var(--color-secondary)' : 'var(--color-text-muted)' }}>
                        {entry.credit > 0 ? formatCurrency(entry.credit) : '—'}
                      </td>
                      <td className="numeric" style={{ fontWeight: 600, color: entry.debit > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                        {entry.debit > 0 ? formatCurrency(entry.debit) : '—'}
                      </td>
                      <td className="numeric" style={{ fontWeight: 700, color: 'var(--color-text)', fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrency(entry.balance)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          </div>

          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--color-text-muted)', textAlign: 'center' }}>
            {meta?.total_entries ?? entries.length} entri buku kas
          </div>
        </div>
      </div>
    </AppShell>
  );
}
