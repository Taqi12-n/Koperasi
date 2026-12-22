<?php

namespace App\Repositories;

use App\Models\ActivityLog;

class ActivityLogRepository
{
    public function __construct(private readonly ActivityLog $model) {}

    public function log(
        string $action,
        ?int $memberId,
        ?string $transactionType = null,
        ?int $amount = null,
        ?string $description = null,
    ): ActivityLog {
        return $this->model->create([
            'action'           => $action,
            'member_id'        => $memberId,
            'transaction_type' => $transactionType,
            'amount'           => $amount,
            'description'      => $description,
            'recorded_by'      => auth()->user()?->username ?? 'sistem',
            'ip_address'       => request()?->ip(),
        ]);
    }
}
