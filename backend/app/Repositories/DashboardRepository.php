<?php

namespace App\Repositories;

use App\Models\Member;
use App\Models\Transaction;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class DashboardRepository
{
    public function __construct(private readonly Transaction $model) {}

    public function getStats(int $totalMembers, int $activeMembers): array
    {
        $totals = $this->model->newQuery()
            ->selectRaw('transaction_type, SUM(amount) as total')
            ->groupBy('transaction_type')
            ->pluck('total', 'transaction_type');

        return [
            'total_members'               => $totalMembers,
            'active_members'              => $activeMembers,
            'total_savings'               => $this->sum($totals, Transaction::SAVINGS_TYPES) - $this->sum($totals, [Transaction::WITHDRAWAL_TYPE]),
            'total_loans_out'             => $this->sum($totals, Transaction::LOAN_TYPES),
            'total_installments_received' => $this->sum($totals, Transaction::INSTALLMENT_TYPES),
            'total_infaq'                 => $this->sum($totals, ['infaq']),
            'remaining_loan_balance'      => $this->outstandingLoans()->sum('remaining'),
            'cooperative_cash'            => $this->sum($totals, Transaction::CREDIT_TYPES) - $this->sum($totals, Transaction::DEBIT_TYPES),
        ];
    }

    public function getMonthlyBreakdown(int $months = 6): array
    {
        // Mulai dari tanggal 1: mengurangi bulan dari tanggal 31 bisa melompati bulan.
        $firstMonth = now()->startOfMonth()->subMonths($months - 1);

        $byMonth = $this->model->newQuery()
            ->selectRaw('date, transaction_type, SUM(amount) as total')
            ->whereBetween('date', [$firstMonth->toDateString(), now()->endOfMonth()->toDateString()])
            ->groupBy('date', 'transaction_type')
            ->get()
            ->groupBy(fn (Transaction $row) => $row->date->format('Y-m'));

        return array_map(function (int $offset) use ($firstMonth, $byMonth): array {
            $month  = $firstMonth->copy()->addMonths($offset);
            $totals = $byMonth->get($month->format('Y-m'), collect())
                ->groupBy('transaction_type')
                ->map(fn (Collection $rows) => $rows->sum('total'));

            return [
                'month'        => $month->locale('id')->isoFormat('MMM'),
                'savings'      => $this->sum($totals, Transaction::SAVINGS_TYPES),
                'withdrawals'  => $this->sum($totals, [Transaction::WITHDRAWAL_TYPE]),
                'loans'        => $this->sum($totals, Transaction::LOAN_TYPES),
                'installments' => $this->sum($totals, Transaction::INSTALLMENT_TYPES),
                'infaq'        => $this->sum($totals, ['infaq']),
                'cash_in'      => $this->sum($totals, ['cash_in']),
                'cash_out'     => $this->sum($totals, ['cash_out']),
            ];
        }, range(0, $months - 1));
    }

    /** Jatuh tempo dianggap satu bulan setelah pencairan atau angsuran terakhir. */
    public function getUpcomingInstallments(int $limit = 10): Collection
    {
        $loans = $this->outstandingLoans()
            ->map(fn (array $loan) => [...$loan, 'due' => Carbon::parse($loan['last_activity'])->addMonthNoOverflow()])
            ->sortBy('due')
            ->take($limit);

        $members = Member::withTrashed()->findMany($loans->pluck('member_id'))->keyBy('id');

        return $loans->map(fn (array $loan) => [
            'member_id'      => $loan['member_id'],
            'member_number'  => $members[$loan['member_id']]->member_number,
            'member_name'    => $members[$loan['member_id']]->name,
            'remaining_loan' => $loan['remaining'],
            'due_date'       => $loan['due']->toDateString(),
            'overdue'        => $loan['due']->toDateString() < now()->toDateString(),
        ])->values();
    }

    /** Sisa pinjaman dihitung per anggota agar kelebihan bayar satu orang tidak menutupi utang orang lain. */
    private function outstandingLoans(): Collection
    {
        return $this->model->newQuery()
            ->selectRaw("member_id, MAX(date) as last_activity, SUM(CASE WHEN transaction_type = 'loan_disbursement' THEN amount ELSE -amount END) as remaining")
            ->whereIn('transaction_type', [...Transaction::LOAN_TYPES, ...Transaction::INSTALLMENT_TYPES])
            ->whereNotNull('member_id')
            ->groupBy('member_id')
            ->toBase()
            ->get()
            ->map(fn (object $row) => [
                'member_id'     => (int) $row->member_id,
                'last_activity' => $row->last_activity,
                'remaining'     => (int) $row->remaining,
            ])
            ->filter(fn (array $row) => $row['remaining'] > 0)
            ->values();
    }

    private function sum(Collection $totals, array $types): int
    {
        return (int) $totals->only($types)->sum();
    }
}
