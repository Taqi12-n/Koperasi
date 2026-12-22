import { DashboardStats, UpcomingInstallment } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import UpcomingInstallments from './UpcomingInstallments';

export default function CashHero({ stats, installments }: { stats?: DashboardStats; installments?: UpcomingInstallment[] }) {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const cash = stats?.cooperative_cash ?? 0;
  const lent = stats?.remaining_loan_balance ?? 0;
  const showSplit = cash > 0 && lent > 0;

  return (
    <div className="cash-hero">
      <div>
        <h1>Kas koperasi <span>per {today}</span></h1>
        <div className="cash-value">{stats ? formatCurrency(cash) : 'Rp –'}</div>

        {showSplit && (
          <div className="split" aria-hidden="true">
            <i style={{ flexGrow: cash, background: 'var(--cobalt)' }} />
            <i style={{ flexGrow: lent, background: 'var(--sky)' }} />
          </div>
        )}
        {stats && (
          <dl className="split-key" style={showSplit ? undefined : { marginTop: 24 }}>
            <div>
              <dt style={{ '--dot': 'var(--cobalt)' } as React.CSSProperties}>Tersedia di kas</dt>
              <dd>{formatCurrency(cash)}</dd>
            </div>
            <div>
              <dt style={{ '--dot': 'var(--sky)' } as React.CSSProperties}>Masih dipinjam anggota</dt>
              <dd>{formatCurrency(lent)}</dd>
            </div>
          </dl>
        )}
      </div>

      {installments && <UpcomingInstallments items={installments} />}
    </div>
  );
}
