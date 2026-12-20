<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    use HasFactory;

    public const TYPE_API = 'api';
    public const TYPE_MANUAL = 'manual';

    protected $fillable = [
        'provider_id',
        'category_id',
        'service_type',
        'external_service_id',
        'raw_name',
        'display_name',
        'display_name_vi',
        'description_vi',
        'description_en',
        'platform',
        'category',
        'type',
        'provider_rate_usd',
        'markup_percent',
        'fixed_price_vnd',
        'price_vnd',
        'min',
        'max',
        'refill',
        'cancel',
        'is_active',
        'provider_removed_at',
    ];

    protected $casts = [
        'provider_rate_usd' => 'decimal:6',
        'markup_percent' => 'decimal:2',
        'fixed_price_vnd' => 'decimal:2',
        'price_vnd' => 'decimal:2',
        'min' => 'integer',
        'max' => 'integer',
        'refill' => 'boolean',
        'cancel' => 'boolean',
        'is_active' => 'boolean',
        'provider_removed_at' => 'datetime',
    ];

    protected $appends = [
        'effective_name',
    ];

    public function provider(): BelongsTo
    {
        return $this->belongsTo(Provider::class);
    }

    public function categoryRecord(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function getEffectiveNameAttribute(): string
    {
        return (string) ($this->display_name_vi ?: $this->display_name ?: $this->raw_name ?? '');
    }

    public function localizedName(string $locale = 'vi'): string
    {
        if ($locale === 'en') {
            return (string) ($this->raw_name ?: $this->display_name_vi ?: $this->display_name ?? '');
        }

        return (string) ($this->display_name_vi ?: $this->display_name ?: $this->raw_name ?? '');
    }

    public static function computePriceVnd(
        float $providerRateUsd,
        float $usdToVndRate,
        float $markupPercent,
        ?float $fixedPriceVnd = null
    ): float {
        if ($fixedPriceVnd !== null && $fixedPriceVnd > 0) {
            return round($fixedPriceVnd, 2);
        }

        $baseVnd = $providerRateUsd * $usdToVndRate;
        $finalVnd = $baseVnd * (1 + ($markupPercent / 100));

        return round($finalVnd, 2);
    }

    public static function inferPlatform(string $category, string $name = ''): string
    {
        return \App\Services\CategoryMapper::detectParentMeta($category, $name)['name_en'];
    }
}
