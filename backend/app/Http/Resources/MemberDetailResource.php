<?php

namespace App\Http\Resources;

use App\Models\Member;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Member */
class MemberDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'member_number'  => $this->member_number,
            'name'           => $this->name,
            'phone'          => $this->phone,
            'address'        => $this->address,
            'join_date'      => $this->join_date->toDateString(),
            'status'         => $this->status,
            'notes'          => $this->notes,
            // Computed financial summary
            'total_savings'      => $this->total_savings,
            'total_loans'        => $this->total_loans,
            'total_installments' => $this->total_installments,
            'remaining_loan'     => $this->remaining_loan,
            // Transaction timeline (loaded separately)
            'transactions' => TransactionResource::collection(
                $this->whenLoaded('transactions')
            ),
            'created_at'     => $this->created_at->toIso8601String(),
        ];
    }
}
