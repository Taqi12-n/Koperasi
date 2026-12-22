export type MemberStatus = 'active' | 'inactive';

/** Harus sama dengan Transaction::ALL_TYPES di backend. */
export type TransactionType =
  | 'mandatory_savings'    // Simpanan Wajib
  | 'principal_savings'    // Simpanan Pokok
  | 'voluntary_savings'    // Simpanan Sukarela
  | 'savings_withdrawal'   // Penarikan Simpanan
  | 'loan_disbursement'    // Pencairan Pinjaman
  | 'loan_installment'     // Angsuran Pinjaman
  | 'infaq'                // Infaq
  | 'cash_in'              // Kas Masuk (mis. modal awal)
  | 'cash_out'             // Kas Keluar (mis. biaya operasional)
  | 'savings_deposit';     // Data lama, tidak ditampilkan di form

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
  total_infaq?: number;
}

export interface UpcomingInstallment {
  member_id: number;
  member_number: string;
  member_name: string;
  remaining_loan: number;
  due_date: string;
  overdue: boolean;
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
  withdrawals?: number;
  infaq?: number;
  cashIn?: number;
  cash_in?: number;
  cashOut?: number;
  cash_out?: number;
}

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  mandatory_savings: 'Simpanan Wajib',
  principal_savings: 'Simpanan Pokok',
  voluntary_savings: 'Simpanan Sukarela',
  savings_withdrawal: 'Penarikan Simpanan',
  loan_disbursement: 'Pencairan Pinjaman',
  loan_installment: 'Angsuran Pinjaman',
  infaq: 'Infaq',
  cash_in: 'Kas Masuk',
  cash_out: 'Kas Keluar',
  savings_deposit: 'Setoran Simpanan',
};

/** Jenis transaksi yang bisa dipilih di form dan filter, dikelompokkan untuk tampilan. */
export const TRANSACTION_TYPE_GROUPS: { label: string; types: TransactionType[] }[] = [
  { label: 'Simpanan', types: ['mandatory_savings', 'principal_savings', 'voluntary_savings', 'savings_withdrawal'] },
  { label: 'Pinjaman', types: ['loan_disbursement', 'loan_installment'] },
  { label: 'Infaq', types: ['infaq'] },
  { label: 'Kas', types: ['cash_in', 'cash_out'] },
];

export const TRANSACTION_CATEGORIES = {
  savings: ['mandatory_savings', 'principal_savings', 'voluntary_savings', 'savings_deposit'] as TransactionType[],
  loans: ['loan_disbursement'] as TransactionType[],
  installments: ['loan_installment'] as TransactionType[],
  infaq: ['infaq'] as TransactionType[],
  cash: ['cash_in', 'cash_out'] as TransactionType[],
};
