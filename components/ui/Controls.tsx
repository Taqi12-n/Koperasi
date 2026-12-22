'use client';

import { ReactNode, useId, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, Trash2 } from 'lucide-react';

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <div className="affix">
      <Search size={17} aria-hidden="true" />
      <input type="search" className="input" placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Segmented<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="segmented no-print" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.id} type="button" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Pager({ page, lastPage, onChange }: { page: number; lastPage: number; onChange: (page: number) => void }) {
  if (lastPage <= 1) return null;
  return (
    <nav className="pager" aria-label="Halaman">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} className="btn btn-soft btn-icon" aria-label="Halaman sebelumnya">
        <ChevronLeft size={18} />
      </button>
      <span>Halaman {page} dari {lastPage}</span>
      <button onClick={() => onChange(page + 1)} disabled={page >= lastPage} className="btn btn-soft btn-icon" aria-label="Halaman berikutnya">
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

/** Tombol hapus yang meminta konfirmasi di tempat. */
export function DeleteButton({ label, pending, onConfirm }: { label: string; pending: boolean; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button onClick={() => setAsking(true)} className="btn btn-quiet" title={label} aria-label={label}>
        <Trash2 size={17} />
      </button>
    );
  }
  return (
    <span className="confirm">
      <button onClick={onConfirm} disabled={pending} className="btn btn-danger btn-sm" autoFocus>Hapus</button>
      <button onClick={() => setAsking(false)} className="btn btn-soft btn-sm">Batal</button>
    </span>
  );
}

interface FieldControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

export function Field({ label, hint, error, children }: {
  label: string;
  hint?: string;
  error?: string;
  children: (control: FieldControlProps) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label className="field-label" htmlFor={id}>{label}{hint && <span> ({hint})</span>}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined })}
      {error && <div className="field-error" id={`${id}-error`}>{error}</div>}
    </div>
  );
}
