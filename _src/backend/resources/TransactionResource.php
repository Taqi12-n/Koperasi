<?php

namespace App\Http\Resources;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Transaction */
class TransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'date'             => $this->date->toDateString(),
            'member_id'        => $this->member_id,
            'member_name'      => $this->member?->name ?? 'Koperasi',
            'member_number'    => $this->member?->member_number ?? null,
            'transaction_type' => $this->transaction_type,
            'amount'           => $this->amount,
            'description'      => $this->description,
            'recorded_by'      => $this->recorded_by,
            'created_at'       => $this->created_at->toIso8601String(),
        ];
    }
}
