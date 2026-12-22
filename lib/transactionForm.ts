import type { MemberStatus, TransactionType } from './types';

const MEMBERLESS: TransactionType[] = ['infaq', 'cash_in', 'cash_out'];
const DEBIT: TransactionType[] = ['loan_disbursement', 'savings_withdrawal', 'cash_out'];
/** Anggota nonaktif hanya boleh menyelesaikan pinjaman dan mengambil simpanannya. */
const OPEN_TO_INACTIVE: TransactionType[] = ['loan_installment', 'savings_withdrawal'];

export function needsMember(type: TransactionType): boolean {
  return !MEMBERLESS.includes(type);
}

export function isDebit(type: TransactionType): boolean {
  return DEBIT.includes(type);
}

export function selectableMembers<T extends { status: MemberStatus }>(type: TransactionType, members: T[]): T[] {
  return OPEN_TO_INACTIVE.includes(type) ? members : members.filter((m) => m.status === 'active');
}
