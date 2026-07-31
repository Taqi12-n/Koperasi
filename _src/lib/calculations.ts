import {
  Transaction,
  Member,
  DashboardStats,
  LedgerEntry,
  MemberSummary,
  MonthlyData,
  TRANSACTION_CATEGORIES,
} from './types';
import { format, parseISO, startOfMonth, isSameMonth } from 'date-fns';
import { id } from 'date-fns/locale';

// ─────────────────────────────────────────────
// Per-member calculations
// ─────────────────────────────────────────────

export function getMemberSavings(memberId: string, transactions: Transaction[]): number {
  return transactions
    .filter(
      (t) =>
        t.memberId === memberId &&
        TRANSACTION_CATEGORIES.savings.includes(t.type)
    )
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getMemberLoansTotal(memberId: string, transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.memberId === memberId && t.type === 'loan_disbursement')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getMemberInstallmentsTotal(memberId: string, transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.memberId === memberId && t.type === 'loan_installment')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getMemberRemainingLoan(memberId: string, transactions: Transaction[]): number {
  const loans = getMemberLoansTotal(memberId, transactions);
  const installments = getMemberInstallmentsTotal(memberId, transactions);
  return Math.max(0, loans - installments);
}

export function getMemberSummary(member: Member, transactions: Transaction[]): MemberSummary {
  const totalSavings = getMemberSavings(member.id, transactions);
  const totalLoans = getMemberLoansTotal(member.id, transactions);
  const totalInstallments = getMemberInstallmentsTotal(member.id, transactions);
  const remainingLoan = Math.max(0, totalLoans - totalInstallments);

  return { member, totalSavings, totalLoans, totalInstallments, remainingLoan };
}

// ─────────────────────────────────────────────
// Dashboard stats
// ─────────────────────────────────────────────

export function computeDashboardStats(
  members: Member[],
  transactions: Transaction[]
): DashboardStats {
  const activeMembers = members.filter((m) => m.status === 'active').length;

  const totalSavings = transactions
    .filter((t) => TRANSACTION_CATEGORIES.savings.includes(t.type))
    .reduce((sum, t) => sum + t.amount, 0);

  const totalLoansOut = transactions
    .filter((t) => t.type === 'loan_disbursement')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalInstallmentsReceived = transactions
    .filter((t) => t.type === 'loan_installment')
    .reduce((sum, t) => sum + t.amount, 0);

  const remainingLoanBalance = Math.max(0, totalLoansOut - totalInstallmentsReceived);

  // Cash = all inflows - all outflows
  const cashIn = transactions
    .filter((t) => t.type === 'cash_in')
    .reduce((sum, t) => sum + t.amount, 0);
  const cashOut = transactions
    .filter((t) => t.type === 'cash_out')
    .reduce((sum, t) => sum + t.amount, 0);
  // Savings and installments increase cash, loans decrease cash
  const cooperativeCash =
    totalSavings + totalInstallmentsReceived + cashIn - totalLoansOut - cashOut;

  return {
    totalMembers: members.length,
    activeMembers,
    totalSavings,
    totalLoansOut,
    totalInstallmentsReceived,
    remainingLoanBalance,
    cooperativeCash,
  };
}

// ─────────────────────────────────────────────
// Ledger generation
// ─────────────────────────────────────────────

export function generateLedger(transactions: Transaction[]): LedgerEntry[] {
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let runningBalance = 0;
  return sorted.map((t) => {
    let debit = 0;
    let credit = 0;

    // Credit = money coming into cooperative cash
    if (
      TRANSACTION_CATEGORIES.savings.includes(t.type) ||
      t.type === 'loan_installment' ||
      t.type === 'cash_in'
    ) {
      credit = t.amount;
    }
    // Debit = money going out of cooperative cash
    if (t.type === 'loan_disbursement' || t.type === 'cash_out') {
      debit = t.amount;
    }

    runningBalance += credit - debit;

    return {
      id: t.id,
      date: t.date,
      memberName: t.memberName,
      description: t.description || labelForType(t.type),
      debit,
      credit,
      balance: runningBalance,
      transactionId: t.id,
      type: t.type,
    };
  });
}

function labelForType(type: Transaction['type']): string {
  const labels: Record<string, string> = {
    savings_deposit: 'Setoran Simpanan',
    mandatory_savings: 'Simpanan Wajib',
    principal_savings: 'Simpanan Pokok',
    voluntary_savings: 'Simpanan Sukarela',
    loan_disbursement: 'Pencairan Pinjaman',
    loan_installment: 'Angsuran Pinjaman',
    cash_in: 'Kas Masuk',
    cash_out: 'Kas Keluar',
  };
  return labels[type] || type;
}

// ─────────────────────────────────────────────
// Monthly chart data (last 6 months)
// ─────────────────────────────────────────────

export function computeMonthlyData(transactions: Transaction[], months = 6): MonthlyData[] {
  const result: MonthlyData[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthLabel = format(date, 'MMM', { locale: id });

    const monthTxns = transactions.filter((t) =>
      isSameMonth(parseISO(t.date), date)
    );

    const savings = monthTxns
      .filter((t) => TRANSACTION_CATEGORIES.savings.includes(t.type))
      .reduce((s, t) => s + t.amount, 0);
    const loans = monthTxns
      .filter((t) => t.type === 'loan_disbursement')
      .reduce((s, t) => s + t.amount, 0);
    const installments = monthTxns
      .filter((t) => t.type === 'loan_installment')
      .reduce((s, t) => s + t.amount, 0);
    const cashIn = monthTxns
      .filter((t) => t.type === 'cash_in')
      .reduce((s, t) => s + t.amount, 0);
    const cashOut = monthTxns
      .filter((t) => t.type === 'cash_out')
      .reduce((s, t) => s + t.amount, 0);

    result.push({ month: monthLabel, savings, loans, installments, cashIn, cashOut });
  }

  return result;
}

// ─────────────────────────────────────────────
// Member transaction timeline
// ─────────────────────────────────────────────

export function getMemberTransactions(memberId: string, transactions: Transaction[]): Transaction[] {
  return transactions
    .filter((t) => t.memberId === memberId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
