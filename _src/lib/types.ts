export type MemberStatus = 'active' | 'inactive';

export type TransactionType =
  | 'savings_deposit'
  | 'mandatory_savings'
  | 'principal_savings'
  | 'voluntary_savings'
  | 'loan_disbursement'
  | 'loan_installment'
  | 'cash_in'
  | 'cash_out';

export interface Member {
  id: string;
  memberNumber: string;
  name: string;
  phone: string;
  address: string;
  joinDate: string; // ISO date string
  status: MemberStatus;
  notes?: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO date string
  memberId: string | null; // null for cash_in/cash_out without member
  memberName: string;
  type: TransactionType;
  amount: number;
  description: string;
  createdAt: string; // ISO datetime string
}

export interface CooperativeSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  registrationNumber: string;
  fiscalYearStart: number; // month 1-12
  logo?: string;
}

// Derived types (computed, never stored)
export interface MemberSummary {
  member: Member;
  totalSavings: number;
  totalLoans: number;
  totalInstallments: number;
  remainingLoan: number;
}

export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  totalSavings: number;
  totalLoansOut: number;
  totalInstallmentsReceived: number;
  remainingLoanBalance: number;
  cooperativeCash: number;
}

export interface LedgerEntry {
  id: string;
  date: string;
  memberName: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  transactionId: string;
  type: TransactionType;
}

export interface MonthlyData {
  month: string;
  savings: number;
  loans: number;
  installments: number;
  cashIn: number;
  cashOut: number;
}

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  savings_deposit: 'Setoran Simpanan',
  mandatory_savings: 'Simpanan Wajib',
  principal_savings: 'Simpanan Pokok',
  voluntary_savings: 'Simpanan Sukarela',
  loan_disbursement: 'Pencairan Pinjaman',
  loan_installment: 'Angsuran Pinjaman',
  cash_in: 'Kas Masuk',
  cash_out: 'Kas Keluar',
};

export const TRANSACTION_CATEGORIES = {
  savings: ['savings_deposit', 'mandatory_savings', 'principal_savings', 'voluntary_savings'] as TransactionType[],
  loans: ['loan_disbursement'] as TransactionType[],
  installments: ['loan_installment'] as TransactionType[],
  cash: ['cash_in', 'cash_out'] as TransactionType[],
};
