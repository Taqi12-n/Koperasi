import Link from 'next/link';
import { UpcomingInstallment } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function UpcomingInstallments({ items = [] }: { items?: UpcomingInstallment[] }) {
  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ fontWeight: 600, fontSize: 13.5 }}>Pengingat Angsuran</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1 }}>
          Jatuh tempo satu bulan setelah pencairan atau angsuran terakhir
        </div>
      </div>
      {items.length === 0 ? (
        <div style={{ padding: 20, fontSize: 13, color: 'var(--color-text-muted)' }}>Tidak ada pinjaman berjalan.</div>
      ) : (
        items.map((item) => (
          <Link
            key={item.member_id}
            href={`/members/${item.member_id}`}
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
              padding: '10px 20px', textDecoration: 'none', color: 'inherit',
              borderBottom: '1px solid var(--color-border-light)',
            }}
          >
            <div>
              <div style={{ fontWeight: 500, fontSize: 13.5 }}>{item.member_name}</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Sisa {formatCurrency(item.remaining_loan)}</div>
            </div>
            <span className={`badge ${item.overdue ? 'badge-red' : 'badge-blue'}`}>
              {item.overdue ? 'Terlambat sejak' : 'Jatuh tempo'} {formatDate(item.due_date)}
            </span>
          </Link>
        ))
      )}
    </div>
  );
}
