'use client';

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { DeleteButton } from '@/components/ui/Controls';
import { isDebit } from '@/lib/transactionForm';
import { TRANSACTION_TYPE_LABELS, Transaction } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';

interface TransactionTableProps {
  transactions: Transaction[];
  /** Sembunyikan nama saat semua transaksi milik satu anggota. */
  hideMember?: boolean;
  onDelete?: (id: string) => void;
  deletingId?: string;
}

export default function TransactionTable({ transactions, hideMember, onDelete, deletingId }: TransactionTableProps) {
  return (
    <table className="data-table tx-table">
      <thead>
        <tr>
          <th>Jenis</th>
          {!hideMember && <th>Anggota</th>}
          <th>Keterangan</th>
          <th>Tanggal</th>
          <th className="numeric">Jumlah</th>
          {onDelete && <th className="actions"><span className="sr-only">Hapus</span></th>}
        </tr>
      </thead>
      <tbody>
        {transactions.map((tx) => {
          const type = tx.transaction_type || tx.type;
          const out = isDebit(type);
          const member = tx.member_name || tx.memberName;
          const label = TRANSACTION_TYPE_LABELS[type] || type;
          return (
            <tr key={tx.id}>
              <td className="tx-main">
                <div className="tx-kind">
                  <span className={`flow ${out ? 'flow-out' : ''}`}>
                    {out ? <ArrowUpRight size={18} aria-label="Keluar" /> : <ArrowDownLeft size={18} aria-label="Masuk" />}
                  </span>
                  <div>
                    <span className="strong">{label}</span>
                    {/* Hanya di HP: kolom lain diringkas ke bawah jenis transaksi */}
                    {!hideMember && <small>{member}</small>}
                    <small>{formatDate(tx.date)}</small>
                    {tx.description && <small>{tx.description}</small>}
                  </div>
                </div>
              </td>
              {!hideMember && <td className="tx-extra">{member}</td>}
              <td className="tx-extra muted">{tx.description || '–'}</td>
              <td className="tx-extra muted nowrap">{formatDate(tx.date)}</td>
              <td className={`numeric strong ${out ? 'out' : ''}`}>{out ? '−' : '+'}{formatCurrency(tx.amount)}</td>
              {onDelete && (
                <td className="actions">
                  <DeleteButton label={`Hapus ${label} ${formatDate(tx.date)}`} pending={deletingId === String(tx.id)} onConfirm={() => onDelete(tx.id)} />
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
