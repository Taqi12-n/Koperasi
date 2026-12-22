import { useId } from 'react';

const TURNS = [0, 60, 120];

/** Tiga cincin yang saling mengait: lambang keanggotaan koperasi. */
export function RingsMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {TURNS.map((turn) => (
        <ellipse key={turn} cx="16" cy="16" rx="13.5" ry="6.5" stroke="#2743E3" strokeWidth="2.6" transform={`rotate(${turn} 16 16)`} />
      ))}
    </svg>
  );
}

export function GlassRings({ size = 200 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-tube`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#F4F8FF" />
          <stop offset="0.35" stopColor="#7FA0FF" />
          <stop offset="0.6" stopColor="#3355EC" />
          <stop offset="1" stopColor="#BFD0FF" />
        </linearGradient>
        <radialGradient id={`${id}-core`} cx="0.62" cy="0.3" r="0.8">
          <stop stopColor="#A9C0FF" />
          <stop offset="0.45" stopColor="#5B7DF8" />
          <stop offset="1" stopColor="#2743E3" />
        </radialGradient>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
      </defs>
      <circle cx="100" cy="100" r="44" fill={`url(#${id}-core)`} />
      {TURNS.map((turn) => (
        <g key={turn} transform={`rotate(${turn + 14} 100 100)`}>
          <ellipse cx="100" cy="100" rx="84" ry="45" stroke={`url(#${id}-tube)`} strokeWidth="15" opacity="0.88" />
          <ellipse cx="100" cy="100" rx="88" ry="49" stroke="#fff" strokeWidth="2" opacity="0.8" filter={`url(#${id}-soft)`} />
          <ellipse cx="100" cy="100" rx="79" ry="40" stroke="#fff" strokeWidth="1.4" opacity="0.55" filter={`url(#${id}-soft)`} />
        </g>
      ))}
    </svg>
  );
}

/** Bidang biru dengan bola kaca di belakang isi halaman. */
export function FieldShapes() {
  return (
    <>
      <div className="field-shape field-swell" />
      <div className="field-shape orb orb-a" />
      <div className="field-shape orb orb-b" />
      <div className="field-shape orb orb-c" />
    </>
  );
}
