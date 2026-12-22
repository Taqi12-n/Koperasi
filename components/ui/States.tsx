import { ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

export function LoadingState({ label }: { label: string }) {
  return (
    <div className="skeleton" role="status">
      <span className="sr-only">{label}</span>
      <i /><i /><i /><i />
    </div>
  );
}

export function ErrorState({ title, error, onRetry }: { title: string; error?: Error | null; onRetry: () => void }) {
  return (
    <div className="state" role="alert">
      <h2>{title}</h2>
      <p>{error?.message || 'Server tidak menjawab. Periksa koneksi, lalu coba lagi.'}</p>
      <button onClick={onRetry} className="btn btn-soft no-print">
        <RefreshCw size={16} aria-hidden="true" /> Coba lagi
      </button>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="state">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
