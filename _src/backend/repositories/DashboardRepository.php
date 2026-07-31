<?php

namespace App\Repositories;

use App\Models\Transaction;
use Illuminate\Support\Collection;

class DashboardRepository
{
    public function __construct(private readonly Transaction $model) {}

    public function getStats(int $totalMembers, int $activeMembers): array
    {
        $savingsTypes   = Transaction::SAVINGS_TYPES;
        $loanTypes      = Transaction::LOAN_TYPES;
        $installTypes   = Transaction::INSTALLMENT_TYPES;

        $totalSavings  = (int) $this->model->whereIn('transaction_type', $savingsTypes)->sum('amount');
        $totalLoans    = (int) $this->model->whereIn('transaction_type', $loanTypes)->sum('amount');
        $totalInstall  = (int) $this->model->whereIn('transaction_type', $installTypes)->sum('amount');
        $cashIn        = (int) $this->model->where('transaction_type', 'cash_in')->sum('amount');
        $cashOut       = (int) $this->model->where('transaction_type', 'cash_out')->sum('amount');

        $remainingLoan    = max(0, $totalLoans - $totalInstall);
        $cooperativeCash  = $totalSavings + $totalInstall + $cashIn - $totalLoans - $cashOut;

        return [
            'total_members'              => $totalMembers,
            'active_members'             => $activeMembers,
            'total_savings'              => $totalSavings,
            'total_loans_out'            => $totalLoans,
            'total_installments_received' => $totalInstall,
            'remaining_loan_balance'     => $remainingLoan,
            'cooperative_cash'           => $cooperativeCash,
        ];
    }

    public function getMonthlyBreakdown(int $months = 6): array
    {
        $result = [];
        $now    = now();

        for ($i = $months - 1; $i >= 0; $i--) {
            $date      = $now->copy()->subMonths($i)->startOfMonth();
            $endDate   = $date->copy()->endOfMonth();
            $monthKey  = $date->format('Y-m');
            $monthLabel = $date->locale('id')->isoFormat('MMM');

            $rows = $this->model->newQuery()
                ->selectRaw('transaction_type, SUM(amount) as total')
                ->whereBetween('date', [$date->toDateString(), $endDate->toDateString()])
                ->groupBy('transaction_type')
                ->pluck('total', 'transaction_type');

            $savings = array_sum(array_map(
                fn ($type) => (int) ($rows[$type] ?? 0),
                Transaction::SAVINGS_TYPES
            ));

            $result[] = [
                'month'        => $monthLabel,
                'savings'      => $savings,
                'loans'        => (int) ($rows['loan_disbursement'] ?? 0),
                'installments' => (int) ($rows['loan_installment'] ?? 0),
                'cash_in'      => (int) ($rows['cash_in'] ?? 0),
                'cash_out'     => (int) ($rows['cash_out'] ?? 0),
            ];
        }

        return $result;
    }
}
