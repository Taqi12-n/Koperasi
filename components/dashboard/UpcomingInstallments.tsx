'use client';

import { useState } from 'react';
import Link from 'next/link';
import { UpcomingInstallment } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';

const PREVIEW = 4;

export default function UpcomingInstallments({ items }: { items: UpcomingInstallment[] }) {
  const [expanded, setExpanded] = useState(false);
  const late = items.filter((item) => item.overdue).length;
  const visible = expanded ? items : items.slice(0, PREVIEW);

  return (
    <section className="glass due">
      <div className="due-head">
        <h2>Angsuran jatuh tempo</h2>
        {late > 0 && <span className="status status-bad">{late} terlambat</span>}
      </div>
      {items.length === 0 ? (
        <p className="muted">Tidak ada pinjaman berjalan. Jatuh tempo muncul di sini setelah pinjaman dicairkan.</p>
      ) : (
        <ul>
          {visible.map((item) => (
            <li key={item.member_id}>
              <Link href={`/members/${item.member_id}`} className="due-row">
                <span>
                  <span className="strong">{item.member_name}</span>
                  <small>Sisa {formatCurrency(item.remaining_loan)}</small>
                </span>
                <span className={`nowrap ${item.overdue ? 'out strong' : ''}`}>
                  {formatDate(item.due_date)}
                  {item.overdue && <small>Terlambat</small>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {items.length > PREVIEW && (
        <button className="text-link due-more" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Ringkas' : `Tampilkan semua (${items.length})`}
        </button>
      )}
    </section>
  );
}
