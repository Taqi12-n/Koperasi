<?php

namespace App\Repositories;

use App\Models\Member;
use App\Services\LedgerLock;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class MemberRepository
{
    public function __construct(private readonly Member $model) {}

    public function paginate(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        return $this->model->newQuery()
            ->withBalances()
            ->when(
                filled($filters['search'] ?? null),
                fn (Builder $q) => $q->where(function (Builder $q) use ($filters) {
                    $term = '%' . $filters['search'] . '%';
                    $q->whereLike('name', $term)
                      ->orWhereLike('member_number', $term)
                      ->orWhereLike('phone', $term);
                })
            )
            ->when(
                filled($filters['status'] ?? null) && $filters['status'] !== 'all',
                fn (Builder $q) => $q->where('status', $filters['status'])
            )
            ->orderBy('member_number')
            ->paginate($perPage);
    }

    public function findById(int $id): Member
    {
        return $this->model->findOrFail($id);
    }

    public function create(array $data): Member
    {
        return LedgerLock::run(function () use ($data): Member {
            $member = $this->model->create($data);
            $this->log('member.created', $member);

            return $member;
        });
    }

    public function update(Member $member, array $data): Member
    {
        $member->update($data);
        $this->log('member.updated', $member);

        return $member->fresh();
    }

    public function delete(Member $member): void
    {
        LedgerLock::run(function () use ($member): void {
            if ($member->remaining_loan > 0) {
                throw ValidationException::withMessages(['member' => 'Anggota masih memiliki sisa pinjaman dan tidak dapat dihapus.']);
            }

            if ($member->total_savings > 0) {
                throw ValidationException::withMessages(['member' => 'Anggota masih memiliki simpanan. Tarik simpanannya lebih dulu.']);
            }

            $member->delete();
            $this->log('member.deleted', $member);
        });
    }

    private function log(string $action, Member $member): void
    {
        app(ActivityLogRepository::class)->log(
            action: $action,
            memberId: $member->id,
            description: "{$member->member_number} {$member->name}",
        );
    }

    public function all(): Collection
    {
        return $this->model->orderBy('member_number')->get();
    }

    public function countActive(): int
    {
        return $this->model->active()->count();
    }
}
