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

    private const BALANCE_TYPES = [
        'sum_deposits'     => Transaction::SAVINGS_TYPES,
        'sum_withdrawals'  => [Transaction::WITHDRAWAL_TYPE],
        'sum_loans'        => Transaction::LOAN_TYPES,
        'sum_installments' => Transaction::INSTALLMENT_TYPES,
    ];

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

    /** Memuat seluruh total keuangan dalam satu query, untuk daftar anggota. */
    public function scopeWithBalances(Builder $query): Builder
    {
        $sums = [];
        foreach (self::BALANCE_TYPES as $alias => $types) {
            $sums["transactions as $alias"] = fn (Builder $q) => $q->whereIn('transaction_type', $types);
        }

        return $query->withSum($sums, 'amount');
    }

    // ─── Computed attributes (dihitung dari transaksi, tidak pernah disimpan) ───

    public function getTotalSavingsAttribute(): int
    {
        return $this->balance('sum_deposits') - $this->balance('sum_withdrawals');
    }

    public function getTotalLoansAttribute(): int
    {
        return $this->balance('sum_loans');
    }

    public function getTotalInstallmentsAttribute(): int
    {
        return $this->balance('sum_installments');
    }

    public function getRemainingLoanAttribute(): int
    {
        return max(0, $this->total_loans - $this->total_installments);
    }

    /** @param  list<string>  $types */
    public function sumOf(array $types): int
    {
        return (int) $this->transactions()->whereIn('transaction_type', $types)->sum('amount');
    }

    private function balance(string $alias): int
    {
        return array_key_exists($alias, $this->attributes)
            ? (int) $this->attributes[$alias]
            : $this->sumOf(self::BALANCE_TYPES[$alias]);
    }

    // ─── Auto-generate member number ─────────────────────────────────

    protected static function booted(): void
    {
        static::creating(function (Member $member) {
            if (empty($member->member_number)) {
                // Memakai id terbesar, bukan jumlah baris, agar nomor tidak pernah terpakai ulang.
                $next = (int) static::withTrashed()->max('id') + 1;
                $member->member_number = 'KOP-' . str_pad($next, 4, '0', STR_PAD_LEFT);
            }
        });
    }
}
