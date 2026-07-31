<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;

class Member extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'member_number',
        'name',
        'phone',
        'address',
        'join_date',
        'status',
        'notes',
    ];

    protected $casts = [
        'join_date' => 'date:Y-m-d',
    ];

    // ─── Relationships ───────────────────────────────────────────────

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class);
    }

    // ─── Scopes ──────────────────────────────────────────────────────

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }

    // ─── Computed attributes (used by repositories) ──────────────────

    /**
     * Get total savings for this member.
     * Computed from transactions — never stored.
     */
    public function getTotalSavingsAttribute(): int
    {
        return (int) $this->transactions()
            ->whereIn('transaction_type', Transaction::SAVINGS_TYPES)
            ->sum('amount');
    }

    /**
     * Get total loans disbursed to this member.
     */
    public function getTotalLoansAttribute(): int
    {
        return (int) $this->transactions()
            ->where('transaction_type', 'loan_disbursement')
            ->sum('amount');
    }

    /**
     * Get total installments paid by this member.
     */
    public function getTotalInstallmentsAttribute(): int
    {
        return (int) $this->transactions()
            ->where('transaction_type', 'loan_installment')
            ->sum('amount');
    }

    /**
     * Get outstanding loan balance.
     */
    public function getRemainingLoanAttribute(): int
    {
        return max(0, $this->total_loans - $this->total_installments);
    }

    // ─── Auto-generate member number ─────────────────────────────────

    protected static function booted(): void
    {
        static::creating(function (Member $member) {
            if (empty($member->member_number)) {
                $count = static::withTrashed()->count();
                $member->member_number = 'KOP-' . str_pad($count + 1, 4, '0', STR_PAD_LEFT);
            }
        });
    }
}
