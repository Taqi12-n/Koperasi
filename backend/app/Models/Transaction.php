<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory, SoftDeletes;

    /** Transaction types that credit cooperative cash */
    public const SAVINGS_TYPES = [
        'savings_deposit',
        'mandatory_savings',
        'principal_savings',
        'voluntary_savings',
    ];

    public const LOAN_TYPES = ['loan_disbursement'];

    public const INSTALLMENT_TYPES = ['loan_installment'];

    public const ALL_TYPES = [
        'savings_deposit',
        'mandatory_savings',
        'principal_savings',
        'voluntary_savings',
        'loan_disbursement',
        'loan_installment',
        'cash_in',
        'cash_out',
    ];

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
        return in_array($this->transaction_type, [
            ...self::SAVINGS_TYPES,
            'loan_installment',
            'cash_in',
        ], true);
    }

    /**
     * Returns true if this transaction debits cooperative cash.
     */
    public function isDebitType(): bool
    {
        return in_array($this->transaction_type, [
            'loan_disbursement',
            'cash_out',
        ], true);
    }
}
