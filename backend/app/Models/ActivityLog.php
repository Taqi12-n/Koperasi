<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    protected $fillable = [
        'action',
        'member_id',
        'transaction_type',
        'amount',
        'description',
        'recorded_by',
        'ip_address',
    ];

    protected $casts = [
        'amount' => 'integer',
    ];

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class)->withTrashed();
    }
}
