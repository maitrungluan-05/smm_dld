<?php

namespace Database\Seeders;

use App\Models\Announcement;
use App\Models\Category;
use App\Models\Provider;
use App\Models\Service;
use App\Models\User;
use App\Services\CategoryMapper;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'admin@dldsmm.local'],
            [
                'name' => 'DLD Admin',
                'password' => Hash::make('DldAdmin@2026'),
                'balance_vnd' => 0,
                'is_admin' => true,
            ]
        );

        User::query()->firstOrCreate(
            ['email' => 'demo@dldsmm.local'],
            [
                'name' => 'Khách hàng Demo',
                'password' => Hash::make('DldUser@2026'),
                'balance_vnd' => 500000,
                'is_admin' => false,
            ]
        );

        app(CategoryMapper::class)->seedDefaults();

        $unlockCat = Category::query()->where('slug', 'facebook-manual-unlock')->first();
        if ($unlockCat && !Service::query()->where('service_type', Service::TYPE_MANUAL)->exists()) {
            Service::create([
                'provider_id' => null,
                'category_id' => $unlockCat->id,
                'service_type' => Service::TYPE_MANUAL,
                'external_service_id' => null,
                'raw_name' => 'Facebook Checkpoint / Disabled Account Recovery (Manual)',
                'display_name' => 'Mở khóa / Kháng nghị tài khoản Facebook bị vô hiệu hóa',
                'display_name_vi' => 'Mở khóa / Kháng nghị tài khoản Facebook bị vô hiệu hóa',
                'description_vi' => 'Xử lý trực tiếp bởi kỹ thuật viên DLD SMM (956, 282, FAQ). Nhập link hoặc UID tài khoản và mô tả tình trạng ở phần ghi chú.',
                'description_en' => 'Handled directly by DLD SMM specialists (956, 282, disabled appeals). Enter profile URL or UID and describe issue in note.',
                'platform' => 'Facebook Manual Support',
                'category' => 'Mở khóa / Kháng nghị Facebook',
                'type' => 'Manual',
                'provider_rate_usd' => 0,
                'markup_percent' => 0,
                'fixed_price_vnd' => 250000,
                'price_vnd' => 250000,
                'min' => 1,
                'max' => 1,
                'refill' => false,
                'cancel' => false,
                'is_active' => true,
            ]);
        }

        if (!Announcement::query()->exists()) {
            Announcement::create([
                'title_vi' => 'Chào mừng đến với DLD SMM Studio',
                'title_en' => 'Welcome to DLD SMM Studio',
                'content_vi' => "Hệ thống dịch vụ mạng xã hội tự động kết hợp hỗ trợ xử lý Facebook thủ công.\nNạp tiền qua VietQR nhanh chóng và theo dõi đơn hàng theo thời gian thực.",
                'content_en' => "Automated social media growth services combined with manual Facebook recovery support.\nFast VietQR deposits and real-time order synchronization.",
                'button_text' => 'Khám phá dịch vụ',
                'button_url' => '#order-desk',
                'is_active' => true,
                'show_once_per_session' => true,
            ]);
        }

        $providerApiKey = (string) config('smm.default_provider.api_key', '');

        if ($providerApiKey !== '') {
            Provider::query()->firstOrCreate(
                ['slug' => (string) config('smm.default_provider.slug', 'smmcloud')],
                [
                    'name' => (string) config('smm.default_provider.name', 'SMMCloud UK'),
                    'api_url' => (string) config('smm.default_provider.api_url', 'https://smmcloud.uk/api/v2'),
                    'api_key' => $providerApiKey,
                    'currency' => 'USD',
                    'usd_to_vnd_rate' => (float) config('smm.default_usd_to_vnd_rate', 26000),
                    'is_active' => true,
                ]
            );
        }
    }
}
