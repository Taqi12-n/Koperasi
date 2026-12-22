export type CsvValue = string | number | null | undefined;

function cell(value: CsvValue): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);

  // Teks berawalan tanda ini akan dijalankan Excel sebagai rumus.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[;"\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** CSV yang langsung terbaca rapi di Excel berbahasa Indonesia (UTF-8 BOM, pemisah titik koma). */
export function toCsv(headers: string[], rows: CsvValue[][]): string {
  return '\uFEFF' + [headers, ...rows].map((row) => row.map(cell).join(';')).join('\r\n');
}
