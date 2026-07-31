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
                $q->where('description', 'LIKE', $term)
                  ->orWhereHas('member', fn ($mq) => $mq->where('name', 'LIKE', $term));
            });
        }

        $transactions = $query->get();

        // Compute running balance
        $balance = 0;
        $entries = $transactions->map(function (Transaction $tx) use (&$balance) {
            $credit = 0;
            $debit  = 0;

            if ($tx->isCreditType()) {
                $credit = $tx->amount;
            } else {
                $debit = $tx->amount;
            }

            $balance += ($credit - $debit);

            return [
                'id'               => $tx->id,
                'date'             => $tx->date->toDateString(),
                'member_name'      => $tx->member?->name ?? 'Koperasi',
                'description'      => $tx->description ?: $this->typeLabel($tx->transaction_type),
                'transaction_type' => $tx->transaction_type,
                'debit'            => $debit,
                'credit'           => $credit,
                'balance'          => $balance,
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
                'final_balance' => $balance,
                'total_entries' => $entries->count(),
            ],
        ]);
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
            'cash_in'           => 'Kas Masuk',
            'cash_out'          => 'Kas Keluar',
            default             => $type,
        };
    }
}
