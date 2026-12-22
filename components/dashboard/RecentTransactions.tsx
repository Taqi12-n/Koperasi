'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { isDebit } from '@/lib/transactionForm';
import { formatCurrency, formatDate } from '@/lib/utils';
import { TRANSACTION_TYPE_LABELS, TRANSACTION_CATEGORIES, TransactionType, Transaction } from '@/lib/types';

const EMPTY_TRANSACTIONS: Transaction[] = [];

function txColor(type: TransactionType): string {
  if (TRANSACTION_CATEGORIES.savings.includes(type)) return 'var(--color-secondary)';
  if (type === 'loan_disbursement') return 'var(--color-warning)';
  if (type === 'loan_installment') return 'var(--color-primary)';
  if (type === 'infaq') return 'var(--color-infaq)';
  if (type === 'cash_in') return 'var(--color-secondary)';
  return 'var(--color-danger)';
}

export default function RecentTransactions({ transactions = EMPTY_TRANSACTIONS }: { transactions?: Transaction[] }) {
  if (!transactions.length) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <div className="empty-state">
          <div className="empty-state-title">Belum ada transaksi</div>
          <div className="empty-state-desc">Tambahkan transaksi pertama Anda.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>Transaksi Terbaru</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1 }}>10 transaksi terakhir</div>
        </div>
        <Link href="/transactions" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: 'var(--color-primary)', fontWeight: 500, textDecoration: 'none' }}>
          Lihat semua <ArrowRight size={13} />
        </Link>
      </div>
      <div style={{ overflowX: 'auto' }}>
      <table className="data-table">
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Anggota</th>
            <th>Jenis</th>
            <th>Keterangan</th>
            <th className="numeric">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const type = tx.transaction_type || tx.type;
            const memberName = tx.member_name || tx.memberName;
            const color = txColor(type);
            const sign = isDebit(type) ? '-' : '+';
            return (
              <tr key={tx.id}>
                <td style={{ color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                  {formatDate(tx.date)}
                </td>
                <td style={{ fontWeight: 500 }}>{memberName}</td>
                <td>
                  <span
                    className="badge"
                    style={{
                      background: color + '16',
                      color,
                    }}
                  >
                    {TRANSACTION_TYPE_LABELS[type as TransactionType] || type}
                  </span>
                </td>
                <td style={{ color: 'var(--color-text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {tx.description || '—'}
                </td>
                <td
                  className="numeric"
                  style={{
                    fontWeight: 600,
                    color,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {sign}{formatCurrency(tx.amount)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
}
