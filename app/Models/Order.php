<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    public const ORDER_TYPE_API = 'api';
    public const ORDER_TYPE_MANUAL = 'manual';

    public const STATUS_PENDING = 'Pending';
    public const STATUS_PROCESSING = 'Processing';
    public const STATUS_IN_PROGRESS = 'In progress';
    public const STATUS_COMPLETED = 'Completed';
    public const STATUS_PARTIAL = 'Partial';
    public const STATUS_CANCELED = 'Canceled';
    public const STATUS_FAILED = 'Failed';

    public const ACTIVE_SYNC_STATUSES = [
        self::STATUS_PENDING,
        self::STATUS_PROCESSING,
        self::STATUS_IN_PROGRESS,
    ];

    protected $fillable = [
        'user_id',
        'service_id',
        'provider_id',
        'order_type',
        'external_order_id',
        'link',
        'quantity',
        'runs',
        'interval',
        'unit_price_vnd',
        'total_charge_vnd',
        'refunded_vnd',
        'start_count',
        'remains',
        'status',
        'provider_charge',
        'provider_currency',
        'last_error',
        'customer_note',
        'admin_note',
        'refill_id',
        'refill_status',
        'last_synced_at',
        'refunded_at',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'runs' => 'integer',
        'interval' => 'integer',
        'unit_price_vnd' => 'decimal:2',
        'total_charge_vnd' => 'decimal:2',
        'refunded_vnd' => 'decimal:2',
        'start_count' => 'integer',
        'remains' => 'integer',
        'provider_charge' => 'decimal:6',
        'last_synced_at' => 'datetime',
        'refunded_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(Provider::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function isManual(): bool
    {
        return $this->order_type === self::ORDER_TYPE_MANUAL;
    }
}
