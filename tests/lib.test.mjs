import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toCsv } from '../lib/csv.ts';
import { todayISO } from '../lib/date.ts';
import { isDebit, needsMember, selectableMembers } from '../lib/transactionForm.ts';

test('tanggal hari ini mengikuti WIB, bukan UTC', () => {
  assert.equal(todayISO(new Date('2026-12-22T06:00:00+07:00')), '2026-12-22');
  assert.equal(todayISO(new Date('2026-12-22T23:59:00+07:00')), '2026-12-22');
});

test('CSV memakai BOM dan titik koma agar rapi di Excel Indonesia', () => {
  assert.equal(toCsv(['Nama', 'Jumlah'], [['Budi', 1500]]), '\uFEFFNama;Jumlah\r\nBudi;1500');
});

test('CSV mengutip pemisah, tanda kutip, dan baris baru', () => {
  assert.equal(toCsv(['A'], [['x;y'], ['a"b'], ['1\n2']]), '\uFEFFA\r\n"x;y"\r\n"a""b"\r\n"1\n2"');
});

test('CSV menetralkan teks yang bisa dijalankan sebagai rumus', () => {
  assert.equal(toCsv(['A'], [['=1+1'], ['@cmd'], ['+62812'], ['-x']]), "\uFEFFA\r\n'=1+1\r\n'@cmd\r\n'+62812\r\n'-x");
});

test('CSV membiarkan angka negatif dan mengosongkan nilai null', () => {
  assert.equal(toCsv(['A', 'B'], [[-5, null]]), '\uFEFFA;B\r\n-5;');
});

test('infaq dan kas tidak memerlukan anggota', () => {
  assert.deepEqual(['infaq', 'cash_in', 'cash_out'].map(needsMember), [false, false, false]);
  assert.deepEqual(['mandatory_savings', 'savings_withdrawal'].map(needsMember), [true, true]);
});

test('anggota nonaktif hanya bisa dipilih untuk angsuran dan penarikan', () => {
  const members = [{ id: 1, status: 'active' }, { id: 2, status: 'inactive' }];
  const ids = (type) => selectableMembers(type, members).map((m) => m.id);
  assert.deepEqual(ids('mandatory_savings'), [1]);
  assert.deepEqual(ids('loan_disbursement'), [1]);
  assert.deepEqual(ids('loan_installment'), [1, 2]);
  assert.deepEqual(ids('savings_withdrawal'), [1, 2]);
});

test('pengeluaran kas dikenali sebagai debit', () => {
  assert.deepEqual(['loan_disbursement', 'savings_withdrawal', 'cash_out'].map(isDebit), [true, true, true]);
  assert.deepEqual(['infaq', 'loan_installment', 'mandatory_savings'].map(isDebit), [false, false, false]);
});
