<?php

namespace App\Repositories;

use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogRepository
{
    public function __construct(private readonly ActivityLog $model) {}

    public function log(
        string $action,
        ?int $memberId,
        ?string $transactionType,
        ?int $amount,
        ?string $description,
    ): ActivityLog {
        return $this->model->create([
            'action'           => $action,
            'member_id'        => $memberId,
            'transaction_type' => $transactionType,
            'amount'           => $amount,
            'description'      => $description,
            'recorded_by'      => 'admin',
            'ip_address'       => request()?->ip(),
        ]);
    }
}
