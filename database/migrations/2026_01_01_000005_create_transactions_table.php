<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('type', 32)->index();
            $table->string('status', 32)->default('completed')->index();
            $table->decimal('amount_vnd', 16, 2);
            $table->decimal('balance_before_vnd', 16, 2)->nullable();
            $table->decimal('balance_after_vnd', 16, 2)->nullable();
            $table->string('reference_code', 64)->nullable()->unique();
            $table->json('bank_meta')->nullable();
            $table->text('note')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at'], 'transactions_user_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
