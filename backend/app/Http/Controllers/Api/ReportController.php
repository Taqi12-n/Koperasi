<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\Transaction;
use App\Repositories\DashboardRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function __construct(private readonly DashboardRepository $dashboardRepo) {}

    public function show(Request $request, string $type): JsonResponse
    {
        return match ($type) {
            'savings'       => $this->savingsReport(),
            'loans'         => $this->loansReport(),
            'installments'  => $this->installmentsReport(),
            'cash'          => $this->cashReport(),
            'members'       => $this->membersReport(),
            'monthly'       => $this->monthlyReport($request),
            default         => response()->json(['error' => 'Invalid report type.'], 422),
        };
    }

    private function savingsReport(): JsonResponse
    {
        $txns = Transaction::with('member:id,name,member_number')
            ->whereIn('transaction_type', [...Transaction::SAVINGS_TYPES, Transaction::WITHDRAWAL_TYPE])
            ->orderByDesc('date')->get();

        return response()->json([
            'data' => $txns->map(fn ($tx) => [
                'id'               => $tx->id,
                'date'             => $tx->date->toDateString(),
                'member_name'      => $tx->member?->name ?? '—',
                'transaction_type' => $tx->transaction_type,
                'description'      => $tx->description,
                'amount'           => $tx->amount,
            ]),
            'meta' => [
                'total' => $txns->sum(fn ($tx) => $tx->isCreditType() ? $tx->amount : -$tx->amount),
                'count' => $txns->count(),
            ],
        ]);
    }

    private function loansReport(): JsonResponse
    {
        $members = Member::withTrashed()->withBalances()->orderBy('member_number')->get()->map(function (Member $m) {
            return [
                'id'                 => $m->id,
                'member_number'      => $m->member_number,
                'name'               => $m->name,
                'total_loans'        => $m->total_loans,
                'total_installments' => $m->total_installments,
                'remaining_loan'     => $m->remaining_loan,
                'status'             => $m->remaining_loan === 0 ? 'lunas' : 'aktif',
            ];
        })->filter(fn ($m) => $m['total_loans'] > 0)->values();

        return response()->json([
            'data' => $members,
            'meta' => [
                'total_loans_out'    => $members->sum('total_loans'),
                'total_remaining'    => $members->sum('remaining_loan'),
                'count'              => $members->count(),
            ],
        ]);
    }

    private function installmentsReport(): JsonResponse
    {
        $txns = Transaction::with('member:id,name')
            ->where('transaction_type', 'loan_installment')
            ->orderByDesc('date')->get();

        return response()->json([
            'data' => $txns->map(fn ($tx) => [
                'id'          => $tx->id,
                'date'        => $tx->date->toDateString(),
                'member_name' => $tx->member?->name ?? '—',
                'description' => $tx->description,
                'amount'      => $tx->amount,
            ]),
            'meta' => [
                'total' => $txns->sum('amount'),
                'count' => $txns->count(),
            ],
        ]);
    }

    private function cashReport(): JsonResponse
    {
        $txns = Transaction::whereIn('transaction_type', Transaction::MEMBERLESS_TYPES)
            ->orderByDesc('date')->get();

        $totalIn  = $txns->whereIn('transaction_type', ['cash_in', 'infaq'])->sum('amount');
        $totalOut = $txns->where('transaction_type', 'cash_out')->sum('amount');

        return response()->json([
            'data' => $txns->map(fn ($tx) => [
                'id'               => $tx->id,
                'date'             => $tx->date->toDateString(),
                'transaction_type' => $tx->transaction_type,
                'description'      => $tx->description,
                'amount'           => $tx->amount,
            ]),
            'meta' => [
                'total_in'  => $totalIn,
                'total_out' => $totalOut,
                'net'       => $totalIn - $totalOut,
            ],
        ]);
    }

    private function membersReport(): JsonResponse
    {
        $members = Member::withBalances()->orderBy('member_number')->get()->map(fn (Member $m) => [
            'id'                 => $m->id,
            'member_number'      => $m->member_number,
            'name'               => $m->name,
            'phone'              => $m->phone,
            'join_date'          => $m->join_date->toDateString(),
            'status'             => $m->status,
            'total_savings'      => $m->total_savings,
            'total_loans'        => $m->total_loans,
            'remaining_loan'     => $m->remaining_loan,
        ]);

        return response()->json([
            'data' => $members,
            'meta' => [
                'total_members'  => $members->count(),
                'active_members' => $members->where('status', 'active')->count(),
                'total_savings'  => $members->sum('total_savings'),
                'total_remaining' => $members->sum('remaining_loan'),
            ],
        ]);
    }

    private function monthlyReport(Request $request): JsonResponse
    {
        $request->validate(['months' => 'integer|min:1|max:24']);

        $months  = (int) $request->query('months', 12);
        $monthly = $this->dashboardRepo->getMonthlyBreakdown($months);

        return response()->json([
            'data' => $monthly,
        ]);
    }
}
