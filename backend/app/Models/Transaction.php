<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory, SoftDeletes;

    /** Setoran simpanan anggota */
    public const SAVINGS_TYPES = [
        'savings_deposit',
        'mandatory_savings',
        'principal_savings',
        'voluntary_savings',
    ];

    public const LOAN_TYPES = ['loan_disbursement'];

    public const INSTALLMENT_TYPES = ['loan_installment'];

    public const WITHDRAWAL_TYPE = 'savings_withdrawal';

    /** Jenis yang tidak memerlukan anggota */
    public const MEMBERLESS_TYPES = ['infaq', 'cash_in', 'cash_out'];

    /** Jenis yang menambah kas koperasi */
    public const CREDIT_TYPES = [...self::SAVINGS_TYPES, 'loan_installment', 'infaq', 'cash_in'];

    /** Jenis yang mengurangi kas koperasi */
    public const DEBIT_TYPES = ['loan_disbursement', self::WITHDRAWAL_TYPE, 'cash_out'];

    public const ALL_TYPES = [...self::CREDIT_TYPES, ...self::DEBIT_TYPES];

    protected $fillable = [
        'date',
        'member_id',
        'transaction_type',
        'amount',
        'description',
        'recorded_by',
    ];

    protected $casts = [
        'date'   => 'date:Y-m-d',
        'amount' => 'integer',
    ];

    // ─── Relationships ───────────────────────────────────────────────

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class)->withTrashed();
    }

    public static function cashBalance(): int
    {
        return (int) static::whereIn('transaction_type', self::CREDIT_TYPES)->sum('amount')
            - (int) static::whereIn('transaction_type', self::DEBIT_TYPES)->sum('amount');
    }

    // ─── Helpers ─────────────────────────────────────────────────────

    public function getMemberNameAttribute(): string
    {
        return $this->member?->name ?? 'Koperasi';
    }

    /**
     * Returns true if this transaction credits cooperative cash.
     */
    public function isCreditType(): bool
    {
        return in_array($this->transaction_type, self::CREDIT_TYPES, true);
    }

    /**
     * Returns true if this transaction debits cooperative cash.
     */
    public function isDebitType(): bool
    {
        return in_array($this->transaction_type, self::DEBIT_TYPES, true);
    }
}
