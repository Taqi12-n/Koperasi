<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Repositories\DashboardRepository;
use App\Repositories\MemberRepository;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        private readonly DashboardRepository $dashboardRepo,
        private readonly MemberRepository $memberRepo,
    ) {}

    public function index(): JsonResponse
    {
        $totalMembers  = Member::count();
        $activeMembers = $this->memberRepo->countActive();

        $stats   = $this->dashboardRepo->getStats($totalMembers, $activeMembers);
        $monthly = $this->dashboardRepo->getMonthlyBreakdown(6);

        $recent = Transaction::with('member:id,name,member_number')
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(10)
            ->get()
            ->map(fn ($tx) => [
                'id'               => $tx->id,
                'date'             => $tx->date->toDateString(),
                'member_id'        => $tx->member_id,
                'member_name'      => $tx->member?->name ?? 'Koperasi',
                'transaction_type' => $tx->transaction_type,
                'amount'           => $tx->amount,
                'description'      => $tx->description,
                'created_at'       => $tx->created_at->toIso8601String(),
            ]);

        return response()->json([
            'data' => [
                'stats'        => $stats,
                'monthly_data' => $monthly,
                'recent_transactions' => $recent,
                'upcoming_installments' => $this->dashboardRepo->getUpcomingInstallments(),
            ],
        ]);
    }
}
