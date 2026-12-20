<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('provider_id')->constrained('providers')->cascadeOnDelete();
            $table->string('external_service_id', 64);
            $table->string('raw_name', 500);
            $table->string('display_name', 500)->nullable();
            $table->string('platform', 64)->default('Khác');
            $table->string('category', 255);
            $table->string('type', 64)->default('Default');
            $table->decimal('provider_rate_usd', 12, 6);
            $table->decimal('markup_percent', 8, 2)->default(25.00);
            $table->decimal('fixed_price_vnd', 14, 2)->nullable();
            $table->decimal('price_vnd', 14, 2);
            $table->unsignedInteger('min')->default(10);
            $table->unsignedInteger('max')->default(10000);
            $table->boolean('refill')->default(false);
            $table->boolean('cancel')->default(false);
            $table->boolean('is_active')->default(false);
            $table->timestamp('provider_removed_at')->nullable();
            $table->timestamps();

            $table->unique(['provider_id', 'external_service_id'], 'services_provider_external_unique');
            $table->index(['is_active', 'platform', 'category'], 'services_active_platform_cat_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
