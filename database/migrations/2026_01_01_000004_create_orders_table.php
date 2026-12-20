<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('service_id')->constrained('services')->restrictOnDelete();
            $table->foreignId('provider_id')->constrained('providers')->restrictOnDelete();
            $table->string('external_order_id', 64)->nullable()->index();
            $table->text('link');
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('runs')->nullable();
            $table->unsignedInteger('interval')->nullable();
            $table->decimal('unit_price_vnd', 14, 2);
            $table->decimal('total_charge_vnd', 16, 2);
            $table->decimal('refunded_vnd', 16, 2)->default(0);
            $table->unsignedInteger('start_count')->nullable();
            $table->unsignedInteger('remains')->nullable();
            $table->string('status', 32)->default('Pending')->index();
            $table->decimal('provider_charge', 14, 6)->nullable();
            $table->string('provider_currency', 10)->nullable();
            $table->text('last_error')->nullable();
            $table->string('refill_id', 64)->nullable();
            $table->string('refill_status', 32)->nullable();
            $table->timestamp('last_synced_at')->nullable();
            $table->timestamp('refunded_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at'], 'orders_user_created_idx');
            $table->index(['provider_id', 'status'], 'orders_provider_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
