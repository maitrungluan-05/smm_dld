<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory;

    public const TYPE_DEPOSIT = 'deposit';
    public const TYPE_ORDER_CHARGE = 'order_charge';
    public const TYPE_ORDER_REFUND = 'order_refund';
    public const TYPE_ADMIN_ADJUSTMENT = 'admin_adjustment';

    public const STATUS_PENDING = 'pending';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_REJECTED = 'rejected';
    public const STATUS_COMPLETED = 'completed';

    protected $fillable = [
        'user_id',
        'order_id',
        'type',
        'status',
        'amount_vnd',
        'balance_before_vnd',
        'balance_after_vnd',
        'reference_code',
        'bank_meta',
        'note',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'amount_vnd' => 'decimal:2',
        'balance_before_vnd' => 'decimal:2',
        'balance_after_vnd' => 'decimal:2',
        'bank_meta' => 'array',
        'approved_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
