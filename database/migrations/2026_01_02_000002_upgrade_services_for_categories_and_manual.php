<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->foreignId('category_id')->nullable()->after('provider_id')->constrained('categories')->nullOnDelete();
            $table->string('service_type', 20)->default('api')->after('category_id');
            $table->string('display_name_vi', 500)->nullable()->after('display_name');
            $table->text('description_vi')->nullable()->after('display_name_vi');
            $table->text('description_en')->nullable()->after('description_vi');

            $table->unsignedBigInteger('provider_id')->nullable()->change();
            $table->string('external_service_id', 64)->nullable()->change();
            $table->string('category', 255)->nullable()->change();
            $table->decimal('provider_rate_usd', 12, 6)->default(0)->change();

            $table->index(['service_type', 'is_active', 'category_id'], 'services_type_active_cat_idx');
        });

        DB::table('services')
            ->whereNotNull('display_name')
            ->whereNull('display_name_vi')
            ->update(['display_name_vi' => DB::raw('display_name')]);
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropIndex('services_type_active_cat_idx');
            $table->dropConstrainedForeignId('category_id');
            $table->dropColumn(['service_type', 'display_name_vi', 'description_vi', 'description_en']);
        });
    }
};

