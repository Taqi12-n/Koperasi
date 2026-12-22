<?php

namespace App\Repositories;

use App\Models\Member;
use App\Models\Transaction;
use App\Services\LedgerLock;
use App\Services\TransactionRules;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class TransactionRepository
{
    public function __construct(private readonly Transaction $model) {}

    public function paginate(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        return $this->model->newQuery()
            ->with('member:id,name,member_number')
            ->when(
                filled($filters['search'] ?? null),
                fn (Builder $q) => $q->where(function (Builder $q) use ($filters) {
                    $term = '%' . $filters['search'] . '%';
                    $q->whereLike('description', $term)
                      ->orWhereHas('member', fn ($mq) => $mq->whereLike('name', $term));
                })
            )
            ->when(
                filled($filters['type'] ?? null) && $filters['type'] !== 'all',
                fn (Builder $q) => $q->where('transaction_type', $filters['type'])
            )
            ->when(
                filled($filters['member_id'] ?? null),
                fn (Builder $q) => $q->where('member_id', $filters['member_id'])
            )
            ->when(
                filled($filters['date_from'] ?? null),
                fn (Builder $q) => $q->where('date', '>=', $filters['date_from'])
            )
            ->when(
                filled($filters['date_to'] ?? null),
                fn (Builder $q) => $q->where('date', '<=', $filters['date_to'])
            )
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function forMember(int $memberId): Collection
    {
        return $this->model->newQuery()
            ->where('member_id', $memberId)
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->get();
    }

    public function create(array $data): Transaction
    {
        return LedgerLock::run(function () use ($data): Transaction {
            $member = isset($data['member_id']) ? Member::findOrFail($data['member_id']) : null;
            app(TransactionRules::class)->assertCanCreate($data['transaction_type'], (int) $data['amount'], $member);

            $transaction = $this->model->create([...$data, 'recorded_by' => auth()->user()?->username]);

            // Log the activity
            app(ActivityLogRepository::class)->log(
                action: 'transaction.created',
                memberId: $data['member_id'] ?? null,
                transactionType: $data['transaction_type'],
                amount: $data['amount'],
                description: $data['description'] ?? null,
            );

            return $transaction->load('member:id,name,member_number');
        });
    }

    public function delete(Transaction $transaction): void
    {
        LedgerLock::run(function () use ($transaction): void {
            app(TransactionRules::class)->assertCanDelete($transaction);

            $transaction->delete();

            app(ActivityLogRepository::class)->log(
                action: 'transaction.deleted',
                memberId: $transaction->member_id,
                transactionType: $transaction->transaction_type,
                amount: $transaction->amount,
                description: 'Dihapus: ' . ($transaction->description ?? ''),
            );
        });
    }

    public function allOrdered(): Collection
    {
        return $this->model->newQuery()
            ->with('member:id,name')
            ->orderBy('date')
            ->orderBy('id')
            ->get();
    }

    // ─── Aggregate helpers used by DashboardRepository ───────────────

    public function totalByTypes(array $types): int
    {
        return (int) $this->model->whereIn('transaction_type', $types)->sum('amount');
    }

    public function monthlyBreakdown(int $months = 6): Collection
    {
        return $this->model->newQuery()
            ->selectRaw(
                "strftime('%Y-%m', date) as month,
                 transaction_type,
                 SUM(amount) as total"
            )
            ->where('date', '>=', now()->subMonths($months)->startOfMonth())
            ->groupByRaw("strftime('%Y-%m', date), transaction_type")
            ->orderBy('month')
            ->get();
    }
}
