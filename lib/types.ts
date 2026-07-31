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
  member_number?: string;
  name: string;
  phone: string;
  address: string;
  joinDate: string;
  join_date?: string;
  status: MemberStatus;
  notes?: string;
  total_savings?: number;
  total_loans?: number;
  total_installments?: number;
  remaining_loan?: number;
}

export interface Transaction {
  id: string;
  date: string;
  memberId: string | null;
  member_id?: string | null;
  memberName: string;
  member_name?: string;
  member_number?: string;
  type: TransactionType;
  transaction_type?: TransactionType;
  amount: number;
  description: string;
  createdAt: string;
  created_at?: string;
}

export interface CooperativeSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  registrationNumber: string;
  registration_number?: string;
  fiscalYearStart: number;
  fiscal_year_start?: number;
  logo?: string;
}

export interface MemberSummary {
  member: Member;
  totalSavings: number;
  totalLoans: number;
  totalInstallments: number;
  remainingLoan: number;
}

export interface DashboardStats {
  totalMembers?: number;
  total_members?: number;
  activeMembers?: number;
  active_members?: number;
  totalSavings?: number;
  total_savings?: number;
  totalLoansOut?: number;
  total_loans_out?: number;
  totalInstallmentsReceived?: number;
  total_installments_received?: number;
  remainingLoanBalance?: number;
  remaining_loan_balance?: number;
  cooperativeCash?: number;
  cooperative_cash?: number;
}

export interface LedgerEntry {
  id: string;
  date: string;
  memberName: string;
  member_name?: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  transactionId: string;
  transaction_id?: string;
  type: TransactionType;
  transaction_type?: TransactionType;
}

export interface MonthlyData {
  month: string;
  savings: number;
  loans: number;
  installments: number;
  cashIn?: number;
  cash_in?: number;
  cashOut?: number;
  cash_out?: number;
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
