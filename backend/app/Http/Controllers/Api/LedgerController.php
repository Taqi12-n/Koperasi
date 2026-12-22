<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LedgerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'search'    => 'nullable|string|max:100',
            'date_from' => 'nullable|date_format:Y-m-d',
            'date_to'   => 'nullable|date_format:Y-m-d',
        ]);

        $query = Transaction::with('member:id,name,member_number')
            ->orderBy('date')
            ->orderBy('id');

        if ($request->filled('member_id') && $request->member_id !== 'all') {
            if ($request->member_id === 'cash') {
                $query->whereNull('member_id');
            } else {
                $query->where('member_id', $request->member_id);
            }
        }

        if ($request->filled('search')) {
            $term = '%' . $request->search . '%';
            $query->where(function ($q) use ($term) {
                $q->whereLike('description', $term)
                  ->orWhereHas('member', fn ($mq) => $mq->whereLike('name', $term));
            });
        }

        if ($request->filled('type') && $request->type !== 'all') {
            $query->where('transaction_type', $request->type);
        }

        $query->when($request->date_from, fn ($q, $date) => $q->where('date', '>=', $date))
            ->when($request->date_to, fn ($q, $date) => $q->where('date', '<=', $date));

        [$balances, $finalBalance] = $this->cashBalances($request->date_to);

        $entries = $query->get()->map(function (Transaction $tx) use ($balances) {
            $credit = $tx->isCreditType() ? $tx->amount : 0;
            $debit  = $tx->isDebitType() ? $tx->amount : 0;

            return [
                'id'               => $tx->id,
                'date'             => $tx->date->toDateString(),
                'member_name'      => $tx->member?->name ?? 'Koperasi',
                'description'      => $tx->description ?: $this->typeLabel($tx->transaction_type),
                'transaction_type' => $tx->transaction_type,
                'debit'            => $debit,
                'credit'           => $credit,
                'balance'          => $balances[$tx->id],
                'transaction_id'   => $tx->id,
            ];
        });

        $totalCredit = $entries->sum('credit');
        $totalDebit  = $entries->sum('debit');

        return response()->json([
            'data' => $entries,
            'meta' => [
                'total_credit' => $totalCredit,
                'total_debit'  => $totalDebit,
                'final_balance' => $finalBalance,
                'total_entries' => $entries->count(),
            ],
        ]);
    }

    /**
     * Saldo kas koperasi setelah setiap transaksi, dihitung dari seluruh
     * transaksi agar tetap benar walaupun tampilan sedang difilter.
     *
     * @return array{0: array<int, int>, 1: int}
     */
    private function cashBalances(?string $until): array
    {
        $balance  = 0;
        $balances = [];

        $rows = Transaction::orderBy('date')->orderBy('id')
            ->when($until, fn ($q, $date) => $q->where('date', '<=', $date))
            ->get(['id', 'transaction_type', 'amount']);

        foreach ($rows as $tx) {
            $balance += $tx->isCreditType() ? $tx->amount : -$tx->amount;
            $balances[$tx->id] = $balance;
        }

        return [$balances, $balance];
    }

    private function typeLabel(string $type): string
    {
        return match ($type) {
            'savings_deposit'  => 'Setoran Simpanan',
            'mandatory_savings' => 'Simpanan Wajib',
            'principal_savings' => 'Simpanan Pokok',
            'voluntary_savings' => 'Simpanan Sukarela',
            'loan_disbursement' => 'Pencairan Pinjaman',
            'loan_installment'  => 'Angsuran Pinjaman',
            'savings_withdrawal' => 'Penarikan Simpanan',
            'infaq'             => 'Infaq',
            'cash_in'           => 'Kas Masuk',
            'cash_out'          => 'Kas Keluar',
            default             => $type,
        };
    }
}
