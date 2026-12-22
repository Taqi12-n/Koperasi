import { ComponentProps } from 'react';
import { TRANSACTION_TYPE_GROUPS, TRANSACTION_TYPE_LABELS } from '@/lib/types';

export default function TransactionTypeSelect({ allLabel, ...props }: { allLabel?: string } & ComponentProps<'select'>) {
  return (
    <select className="input select" {...props}>
      {allLabel && <option value="all">{allLabel}</option>}
      {TRANSACTION_TYPE_GROUPS.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.types.map((type) => (
            <option key={type} value={type}>{TRANSACTION_TYPE_LABELS[type]}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
