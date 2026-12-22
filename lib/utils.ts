import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, isValid } from 'date-fns';
import { id } from 'date-fns/locale';
import { CsvValue, toCsv } from './csv';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

const COMPACT_UNITS: [number, string][] = [[1_000_000_000, 'miliar'], [1_000_000, 'jt'], [1_000, 'rb']];

export function formatCurrencyCompact(amount: number): string {
  const unit = COMPACT_UNITS.find(([size]) => Math.abs(amount) >= size);
  if (!unit) return formatCurrency(amount);
  const value = (Math.abs(amount) / unit[0]).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  return `${amount < 0 ? '-' : ''}Rp ${value} ${unit[1]}`;
}

export function formatDate(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (!isValid(d)) return dateStr;
    return format(d, 'd MMM yyyy', { locale: id });
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (!isValid(d)) return dateStr;
    return format(d, 'dd/MM/yyyy');
  } catch {
    return dateStr;
  }
}

export function formatMonthYear(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (!isValid(d)) return dateStr;
    return format(d, 'MMM yyyy', { locale: id });
  } catch {
    return dateStr;
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function generateMemberNumber(existingCount: number): string {
  const num = String(existingCount + 1).padStart(4, '0');
  return `KOP-${num}`;
}

export function nowISO(): string {
  return new Date().toISOString();
}

export function parseAmount(value: string): number {
  const clean = value.replace(/[^\d]/g, '');
  return parseInt(clean, 10) || 0;
}

export function formatAmountInput(value: string): string {
  const num = value.replace(/[^\d]/g, '');
  if (!num) return '';
  return new Intl.NumberFormat('id-ID').format(parseInt(num, 10));
}

export function formatPrintTimestamp(date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

export function formatFilenameTimestamp(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + '_' + [pad(date.getHours()), pad(date.getMinutes())].join('-');
}

export function printWithFileName(baseName: string) {
  const previousTitle = document.title;
  const cleanBaseName = baseName
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

  document.title = `${cleanBaseName}_${formatFilenameTimestamp()}`;

  const restoreTitle = () => {
    document.title = previousTitle;
    window.removeEventListener('afterprint', restoreTitle);
  };

  window.addEventListener('afterprint', restoreTitle);
  window.print();
  window.setTimeout(restoreTitle, 1000);
}

export function downloadCsv(baseName: string, headers: string[], rows: CsvValue[][]) {
  const url = URL.createObjectURL(new Blob([toCsv(headers, rows)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${baseName.replace(/\s+/g, '-')}_${formatFilenameTimestamp()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
