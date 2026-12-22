<?php

namespace App\Services;

use App\Models\Member;
use App\Models\Transaction;
use Illuminate\Validation\ValidationException;

/** Aturan yang menjaga saldo kas, simpanan, dan pinjaman tetap masuk akal. */
class TransactionRules
{
    /** Anggota nonaktif hanya boleh menyelesaikan kewajiban dan haknya. */
    private const INACTIVE_MEMBER_TYPES = ['loan_installment', Transaction::WITHDRAWAL_TYPE];

    /** Simpanan pokok dan wajib baru bisa ditarik setelah anggota nonaktif. */
    private const FREELY_WITHDRAWABLE_TYPES = ['voluntary_savings', 'savings_deposit'];

    public function assertCanCreate(string $type, int $amount, ?Member $member): void
    {
        if ($member && $member->status !== 'active' && ! in_array($type, self::INACTIVE_MEMBER_TYPES, true)) {
            $this->reject('member_id', 'Anggota tidak aktif hanya dapat membayar angsuran atau menarik simpanan.');
        }

        if ($type === 'loan_installment') {
            $this->assertWithin($amount, $member->remaining_loan, 'Angsuran melebihi sisa pinjaman');
        }

        if ($type === Transaction::WITHDRAWAL_TYPE) {
            $this->assertWithin($amount, $this->withdrawable($member), 'Penarikan melebihi simpanan yang dapat ditarik');
        }

        if (in_array($type, Transaction::DEBIT_TYPES, true)) {
            $this->assertWithin($amount, Transaction::cashBalance(), 'Jumlah melebihi saldo kas');
        }
    }

    public function assertCanDelete(Transaction $transaction): void
    {
        $type = $transaction->transaction_type;
        $amount = $transaction->amount;
        $member = $transaction->member;

        if ($transaction->isCreditType() && $amount > Transaction::cashBalance()) {
            $this->reject('transaction', 'Transaksi tidak dapat dihapus karena saldo kas akan menjadi minus.');
        }

        if ($type === 'loan_disbursement' && $amount > $member->remaining_loan) {
            $this->reject('transaction', 'Pinjaman yang sudah diangsur tidak dapat dihapus. Hapus angsurannya lebih dulu.');
        }

        if (in_array($type, Transaction::SAVINGS_TYPES, true)) {
            $limit = in_array($type, self::FREELY_WITHDRAWABLE_TYPES, true) && $member->status === 'active'
                ? $this->withdrawable($member)
                : $member->total_savings;

            if ($amount > $limit) {
                $this->reject('transaction', 'Simpanan yang sudah ditarik tidak dapat dihapus. Hapus penarikannya lebih dulu.');
            }
        }
    }

    private function withdrawable(Member $member): int
    {
        if ($member->status !== 'active') {
            return max(0, $member->total_savings);
        }

        return max(0, $member->sumOf(self::FREELY_WITHDRAWABLE_TYPES) - $member->sumOf([Transaction::WITHDRAWAL_TYPE]));
    }

    private function assertWithin(int $amount, int $limit, string $message): void
    {
        if ($amount > $limit) {
            $this->reject('amount', $message.' (Rp'.number_format($limit, 0, ',', '.').').');
        }
    }

    private function reject(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => $message]);
    }
}
