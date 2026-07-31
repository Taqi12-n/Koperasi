<?php

namespace App\Repositories;

use App\Models\Member;
use App\Models\Transaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class MemberRepository
{
    public function __construct(private readonly Member $model) {}

    public function paginate(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        return $this->model->newQuery()
            ->when(
                filled($filters['search'] ?? null),
                fn (Builder $q) => $q->where(function (Builder $q) use ($filters) {
                    $term = '%' . $filters['search'] . '%';
                    $q->where('name', 'LIKE', $term)
                      ->orWhere('member_number', 'LIKE', $term)
                      ->orWhere('phone', 'LIKE', $term);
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
        return $this->model->create($data);
    }

    public function update(Member $member, array $data): Member
    {
        $member->update($data);
        return $member->fresh();
    }

    public function delete(Member $member): void
    {
        $member->delete();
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
