'use client';

import { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSettings } from '@/lib/api/settings';
import { MemberStatus } from '@/lib/types';
import { formatPrintTimestamp } from '@/lib/utils';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  numeric?: boolean;
  /** Menjadi judul baris saat tabel tampil sebagai daftar di HP. */
  primary?: boolean;
  actions?: boolean;
}

export function DataTable<T>({ columns, rows, rowKey }: { columns: Column<T>[]; rows: T[]; rowKey: (row: T, index: number) => string | number }) {
  const cellClass = (c: Column<T>, content?: ReactNode) =>
    [c.numeric && 'numeric', c.primary && 'primary', c.actions && 'actions', content === '–' && 'blank'].filter(Boolean).join(' ') || undefined;

  return (
    <table className="data-table">
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.header} className={cellClass(c)}>{c.actions ? <span className="sr-only">{c.header}</span> : c.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={rowKey(row, index)}>
            {columns.map((c) => {
              const content = c.cell(row);
              // Nilai kosong ("–") disembunyikan saat tabel tampil sebagai daftar.
              return <td key={c.header} data-label={c.header} className={cellClass(c, content)}>{content}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Figures({ items, className = '' }: { items: { label: string; value: ReactNode; note?: ReactNode }[]; className?: string }) {
  return (
    <dl className={`panel figures ${className}`}>
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}{item.note && <small>{item.note}</small>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MemberStatusLabel({ status }: { status: MemberStatus | string }) {
  return status === 'active'
    ? <span className="status status-good">Aktif</span>
    : <span className="status">Tidak aktif</span>;
}

export function PrintHeader({ title, details }: { title: string; details: [string, ReactNode][] }) {
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings });
  return (
    <div className="print-only print-header">
      <div>{settings?.name}</div>
      <div className="print-title">{title}</div>
      <div className="print-meta">
        <div><strong>Dicetak:</strong> {formatPrintTimestamp()}</div>
        {details.map(([label, value]) => <div key={label}><strong>{label}:</strong> {value}</div>)}
      </div>
    </div>
  );
}
