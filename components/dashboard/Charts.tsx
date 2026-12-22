'use client';

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MonthlyData } from '@/lib/types';
import { formatCurrency, formatCurrencyCompact } from '@/lib/utils';

// Pasangan ini lolos uji kontras dan buta warna di atas putih.
const COBALT = '#2743E3';
const SKY = '#3E9BDC';
const COBALT_QUIET = '#A3B7FA';

const AXIS = { fontSize: 13, fill: '#4A5682' };
const HOVER = { fill: '#DCE5FF', opacity: 0.6 };

interface TipProps {
  active?: boolean;
  label?: string;
  payload?: { name: string; value: number }[];
  colors?: Record<string, string>;
}

function Tip({ active, label, payload, colors }: TipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tip">
      <strong>{label}</strong>
      {payload.map((p) => (
        <div key={p.name}>
          {colors && <i style={{ background: colors[p.name], outline: '1px solid #fff' }} />}
          {p.name} {formatCurrency(p.value)}
        </div>
      ))}
    </div>
  );
}

const FLOW_COLORS = { Masuk: COBALT, Keluar: SKY };

export function CashFlowChart({ data }: { data: MonthlyData[] }) {
  const rows = data.map((d) => ({
    month: d.month,
    Masuk: d.savings + d.installments + (d.infaq ?? 0) + (d.cash_in ?? 0),
    Keluar: d.loans + (d.withdrawals ?? 0) + (d.cash_out ?? 0),
  }));
  const hasData = rows.some((r) => r.Masuk || r.Keluar);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Arus kas {data.length} bulan terakhir</h2>
        <div className="legend">
          {Object.entries(FLOW_COLORS).map(([name, color]) => (
            <span key={name}><i style={{ background: color }} />{name}</span>
          ))}
        </div>
      </div>
      <div className="chart-body" aria-hidden="true">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={rows} barGap={2} maxBarSize={24} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#E6ECFD" vertical={false} />
            <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS} axisLine={false} tickLine={false} width={74} tickCount={4} domain={hasData ? undefined : [0, 1_000_000]} tickFormatter={formatCurrencyCompact} />
            <Tooltip content={<Tip colors={FLOW_COLORS} />} cursor={HOVER} />
            <Bar dataKey="Masuk" fill={COBALT} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="Keluar" fill={SKY} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Arus kas per bulan</caption>
        <thead><tr><th>Bulan</th><th>Masuk</th><th>Keluar</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}><td>{r.month}</td><td>{formatCurrency(r.Masuk)}</td><td>{formatCurrency(r.Keluar)}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const SERIES = [
  { key: 'savings', label: 'Simpanan masuk' },
  { key: 'loans', label: 'Pinjaman dicairkan' },
  { key: 'installments', label: 'Angsuran diterima' },
] as const;

/** Tiga grafik kecil berskala sama, sehingga tinggi batang bisa dibandingkan antar grafik. */
export function MonthlyActivity({ data }: { data: MonthlyData[] }) {
  const max = Math.max(1, ...data.flatMap((d) => SERIES.map((s) => d[s.key])));
  const latest = data.at(-1);

  return (
    <section className="panel panel-tint">
      <div className="panel-head">
        <h2>Aktivitas per bulan</h2>
        <span className="chart-note">Angka menunjukkan bulan ini</span>
      </div>
      <div className="multiples">
        {SERIES.map(({ key, label }) => (
          <div key={key}>
            <h3>{label}</h3>
            <strong>{formatCurrency(latest?.[key] ?? 0)}</strong>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={data} maxBarSize={24} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="month" tick={{ ...AXIS, fontSize: 12 }} axisLine={{ stroke: '#C6D3F8' }} tickLine={false} interval="preserveStartEnd" />
                <YAxis hide domain={[0, max]} />
                <Tooltip content={<Tip />} cursor={{ fill: '#fff', opacity: 0.6 }} />
                <Bar dataKey={key} name={label} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {data.map((_, i) => <Cell key={i} fill={i === data.length - 1 ? COBALT : COBALT_QUIET} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>
    </section>
  );
}
