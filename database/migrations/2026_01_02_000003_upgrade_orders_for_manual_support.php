<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('order_type', 20)->default('api')->after('provider_id');
            $table->text('customer_note')->nullable()->after('last_error');
            $table->text('admin_note')->nullable()->after('customer_note');

            $table->unsignedBigInteger('provider_id')->nullable()->change();

            $table->index(['order_type', 'status'], 'orders_type_status_idx');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex('orders_type_status_idx');
            $table->dropColumn(['order_type', 'customer_note', 'admin_note']);
        });
    }
};

