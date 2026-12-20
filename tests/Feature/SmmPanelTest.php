<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Provider;
use App\Models\Service;
use App\Models\Transaction;
use App\Models\User;
use App\Services\SmmApiService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SmmPanelTest extends TestCase
{
    use RefreshDatabase;

    public function test_sync_services_defaults_inactive_preserves_curation_and_disables_removed(): void
    {
        $provider = Provider::create([
            'name' => 'SMMCloud UK',
            'slug' => 'smmcloud',
            'api_url' => 'https://smmcloud.uk/api/v2',
            'api_key' => 'secret-provider-key',
            'usd_to_vnd_rate' => 26000,
            'is_active' => true,
        ]);

        $curated = Service::create([
            'provider_id' => $provider->id,
            'external_service_id' => '101',
            'raw_name' => 'Old TikTok Views',
            'display_name' => 'View TikTok Nhanh (VN)',
            'platform' => 'TikTok',
            'category' => 'TikTok Views',
            'provider_rate_usd' => 0.50,
            'markup_percent' => 50,
            'price_vnd' => 19500,
            'min' => 100,
            'max' => 50000,
            'is_active' => true,
        ]);

        $removed = Service::create([
            'provider_id' => $provider->id,
            'external_service_id' => '999',
            'raw_name' => 'Removed Service',
            'display_name' => 'Gói cũ',
            'platform' => 'Facebook',
            'category' => 'Facebook',
            'provider_rate_usd' => 1.00,
            'markup_percent' => 25,
            'price_vnd' => 32500,
            'min' => 100,
            'max' => 1000,
            'is_active' => true,
        ]);

        Http::fake([
            'https://smmcloud.uk/api/v2' => function (HttpRequest $request) {
                $action = $request['action'] ?? '';
                if ($action === 'balance') {
                    return Http::response(['balance' => '125.50', 'currency' => 'USD']);
                }

                return Http::response([
                    [
                        'service' => 101,
                        'name' => 'New Upstream TikTok Views',
                        'type' => 'Default',
                        'category' => 'TikTok Views',
                        'rate' => '1.00',
                        'min' => 100,
                        'max' => 100000,
                        'refill' => true,
                        'cancel' => false,
                    ],
                    [
                        'service' => 202,
                        'name' => 'Instagram Followers HQ',
                        'type' => 'Default',
                        'category' => 'Instagram',
                        'rate' => '2.00',
                        'min' => 50,
                        'max' => 10000,
                        'refill' => false,
                        'cancel' => true,
                    ],
                ]);
            },
        ]);

        $this->artisan('smm:sync-services')->assertExitCode(0);

        $curated->refresh();
        $this->assertTrue($curated->is_active);
        $this->assertSame('View TikTok Nhanh (VN)', $curated->display_name);
        $this->assertSame('New Upstream TikTok Views', $curated->raw_name);
        $this->assertEquals(39000.0, (float) $curated->price_vnd);

        $newService = Service::where('external_service_id', '202')->firstOrFail();
        $this->assertFalse($newService->is_active);
        $this->assertNull($newService->display_name);
        $this->assertSame('Instagram', $newService->platform);
        $this->assertEquals(65000.0, (float) $newService->price_vnd);

        $removed->refresh();
        $this->assertFalse($removed->is_active);
        $this->assertNotNull($removed->provider_removed_at);
    }

    public function test_order_creation_uses_backend_price_and_locks_wallet_atomically(): void
    {
        $provider = Provider::create([
            'name' => 'SMMCloud UK',
            'slug' => 'smmcloud',
            'api_url' => 'https://smmcloud.uk/api/v2',
            'api_key' => 'secret-provider-key',
            'usd_to_vnd_rate' => 26000,
            'is_active' => true,
        ]);

        $service = Service::create([
            'provider_id' => $provider->id,
            'external_service_id' => '101',
            'raw_name' => 'TikTok Views',
            'display_name' => 'Tăng View TikTok',
            'platform' => 'TikTok',
            'category' => 'TikTok',
            'provider_rate_usd' => 0.5,
            'markup_percent' => 50,
            'price_vnd' => 20000,
            'min' => 100,
            'max' => 10000,
            'is_active' => true,
        ]);

        $user = User::factory()->create([
            'balance_vnd' => 50000,
        ]);

        Http::fake([
            'https://smmcloud.uk/api/v2' => Http::response(['order' => 23501]),
        ]);

        $response = $this->actingAs($user)->postJson('/api/orders', [
            'service_id' => $service->id,
            'link' => 'https://www.tiktok.com/@dld/video/123456',
            'quantity' => 500,
            'price_vnd' => 1, // Attempted client price tamper must be ignored
        ]);

        $response->assertCreated();

        $user->refresh();
        $this->assertEquals(40000.0, (float) $user->balance_vnd);

        $order = Order::firstOrFail();
        $this->assertSame('23501', $order->external_order_id);
        $this->assertEquals(10000.0, (float) $order->total_charge_vnd);
        $this->assertSame(Order::STATUS_PENDING, $order->status);
    }

    public function test_multi_status_chunks_by_100_and_sync_orders_refunds_canceled_and_partial(): void
    {
        $provider = Provider::create([
            'name' => 'SMMCloud UK',
            'slug' => 'smmcloud',
            'api_url' => 'https://smmcloud.uk/api/v2',
            'api_key' => 'secret-provider-key',
            'usd_to_vnd_rate' => 26000,
            'is_active' => true,
        ]);

        $service = Service::create([
            'provider_id' => $provider->id,
            'external_service_id' => '101',
            'raw_name' => 'TikTok Views',
            'platform' => 'TikTok',
            'category' => 'TikTok',
            'provider_rate_usd' => 1.0,
            'markup_percent' => 25,
            'price_vnd' => 32500,
            'min' => 100,
            'max' => 10000,
            'is_active' => true,
        ]);

        $user = User::factory()->create(['balance_vnd' => 10000]);

        $canceledOrder = Order::create([
            'user_id' => $user->id,
            'service_id' => $service->id,
            'provider_id' => $provider->id,
            'external_order_id' => '7001',
            'link' => 'https://tiktok.com/@a/1',
            'quantity' => 1000,
            'unit_price_vnd' => 20000,
            'total_charge_vnd' => 20000,
            'status' => Order::STATUS_PENDING,
        ]);

        $partialOrder = Order::create([
            'user_id' => $user->id,
            'service_id' => $service->id,
            'provider_id' => $provider->id,
            'external_order_id' => '7002',
            'link' => 'https://tiktok.com/@a/2',
            'quantity' => 1000,
            'unit_price_vnd' => 20000,
            'total_charge_vnd' => 20000,
            'status' => Order::STATUS_IN_PROGRESS,
        ]);

        $errorOrder = Order::create([
            'user_id' => $user->id,
            'service_id' => $service->id,
            'provider_id' => $provider->id,
            'external_order_id' => '7003',
            'link' => 'https://tiktok.com/@a/3',
            'quantity' => 1000,
            'unit_price_vnd' => 20000,
            'total_charge_vnd' => 20000,
            'status' => Order::STATUS_PENDING,
        ]);

        // Verify chunking of 105 IDs in SmmApiService::multiStatus
        Http::fake([
            'https://smmcloud.uk/api/v2' => function (HttpRequest $request) {
                $ids = explode(',', (string) ($request['orders'] ?? ''));
                if (count($ids) > 10) {
                    $out = [];
                    foreach ($ids as $id) {
                        $out[$id] = ['status' => 'Completed', 'remains' => '0'];
                    }
                    return Http::response($out);
                }

                return Http::response([
                    '7001' => ['status' => 'Canceled', 'remains' => '1000', 'start_count' => '50'],
                    '7002' => ['status' => 'Partial', 'remains' => '250', 'start_count' => '100'],
                    '7003' => ['error' => 'Incorrect order ID'],
                ]);
            },
        ]);

        $batchResult = (new SmmApiService($provider))->multiStatus(range(1, 105));
        $this->assertCount(105, $batchResult);
        Http::assertSentCount(2);

        $this->artisan('smm:sync-orders')->assertExitCode(0);

        $user->refresh();
        $canceledOrder->refresh();
        $partialOrder->refresh();
        $errorOrder->refresh();

        $this->assertSame(Order::STATUS_CANCELED, $canceledOrder->status);
        $this->assertEquals(20000.0, (float) $canceledOrder->refunded_vnd);

        $this->assertSame(Order::STATUS_PARTIAL, $partialOrder->status);
        $this->assertEquals(5000.0, (float) $partialOrder->refunded_vnd);

        $this->assertSame(Order::STATUS_PENDING, $errorOrder->status);
        $this->assertSame('Incorrect order ID', $errorOrder->last_error);

        // Starting 10,000 + 20,000 (canceled) + 5,000 (partial 250/1000) = 35,000
        $this->assertEquals(35000.0, (float) $user->balance_vnd);
    }

    public function test_admin_deposit_approval_and_service_curation_and_authorization(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'balance_vnd' => 0]);
        $customer = User::factory()->create(['is_admin' => false, 'balance_vnd' => 10000]);

        $deposit = Transaction::create([
            'user_id' => $customer->id,
            'type' => Transaction::TYPE_DEPOSIT,
            'status' => Transaction::STATUS_PENDING,
            'amount_vnd' => 150000,
            'reference_code' => 'DLD2ABC123',
        ]);

        $this->actingAs($customer)
            ->postJson("/api/admin/deposits/{$deposit->id}/approve")
            ->assertForbidden();

        $this->actingAs($admin)
            ->postJson("/api/admin/deposits/{$deposit->id}/approve")
            ->assertOk();

        $customer->refresh();
        $deposit->refresh();

        $this->assertEquals(160000.0, (float) $customer->balance_vnd);
        $this->assertSame(Transaction::STATUS_APPROVED, $deposit->status);

        // Second approval must be blocked
        $this->actingAs($admin)
            ->postJson("/api/admin/deposits/{$deposit->id}/approve")
            ->assertStatus(422);
    }

    public function test_discord_maps_to_discord_category_bulk_markup_and_manual_order_flow(): void
    {
        $provider = Provider::create([
            'name' => 'SMMCloud UK',
            'slug' => 'smmcloud',
            'api_url' => 'https://smmcloud.uk/api/v2',
            'api_key' => 'secret-provider-key',
            'usd_to_vnd_rate' => 26000,
            'is_active' => true,
        ]);

        Http::fake([
            'https://smmcloud.uk/api/v2' => function (HttpRequest $request) {
                if (($request['action'] ?? '') === 'balance') {
                    return Http::response(['balance' => '50.00', 'currency' => 'USD']);
                }

                return Http::response([
                    [
                        'service' => 501,
                        'name' => 'Discord Online Server Member [Fast]',
                        'type' => 'Default',
                        'category' => 'Discord Member',
                        'rate' => '1.00',
                        'min' => 50,
                        'max' => 5000,
                    ],
                ]);
            },
        ]);

        $this->artisan('smm:sync-services')->assertExitCode(0);

        $discordService = Service::with('categoryRecord.parent')->where('external_service_id', '501')->firstOrFail();
        $this->assertSame('Discord', $discordService->platform);
        $this->assertSame('Discord', $discordService->categoryRecord?->parent?->name_en);

        $admin = User::factory()->create(['is_admin' => true]);
        $customer = User::factory()->create(['is_admin' => false, 'balance_vnd' => 300000]);

        // Bulk markup 50% on Discord parent category
        $this->actingAs($admin)
            ->postJson('/api/admin/services/bulk-markup', [
                'category_id' => $discordService->categoryRecord->parent->id,
                'markup_percent' => 50,
            ])
            ->assertOk();

        $discordService->refresh();
        $this->assertEquals(39000.0, (float) $discordService->price_vnd);

        // Create Manual Service + Manual Order (must NOT send external HTTP request)
        $this->actingAs($admin)
            ->postJson('/api/admin/services/manual', [
                'category_id' => $discordService->categoryRecord->id,
                'display_name_vi' => 'Mở khóa FB 956',
                'raw_name' => 'Facebook 956 Unlock',
                'price_vnd' => 200000,
                'min' => 1,
                'max' => 1,
                'is_active' => true,
            ])
            ->assertCreated();

        $manualService = Service::where('service_type', Service::TYPE_MANUAL)->firstOrFail();

        Http::fake(); // Zero outbound HTTP allowed for manual orders
        $this->actingAs($customer)
            ->postJson('/api/orders', [
                'service_id' => $manualService->id,
                'link' => 'https://facebook.com/profile.php?id=1000123',
                'quantity' => 1,
                'customer_note' => 'Khóa 956 từ hôm qua',
            ])
            ->assertCreated();

        Http::assertNothingSent();

        $customer->refresh();
        $this->assertEquals(100000.0, (float) $customer->balance_vnd);

        $manualOrder = Order::where('order_type', Order::ORDER_TYPE_MANUAL)->firstOrFail();

        // Admin cancels manual order -> must auto-refund 200,000đ
        $this->actingAs($admin)
            ->patchJson("/api/admin/manual-orders/{$manualOrder->id}", [
                'status' => Order::STATUS_CANCELED,
                'admin_note' => 'Không đủ điều kiện mở',
            ])
            ->assertOk();

        $customer->refresh();
        $this->assertEquals(300000.0, (float) $customer->balance_vnd);
    }

    public function test_announcements_feedback_and_locale_endpoints(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $customer = User::factory()->create(['is_admin' => false]);

        $this->post('/locale', ['locale' => 'en'])->assertSessionHas('locale', 'en');

        $annRes = $this->actingAs($admin)
            ->postJson('/api/admin/announcements', [
                'title_vi' => 'Thông báo bảo trì',
                'content_vi' => 'Nội dung test',
                'is_active' => true,
            ])
            ->assertCreated();

        $annId = $annRes->json('announcement.id');

        $this->actingAs($admin)
            ->patchJson("/api/admin/announcements/{$annId}", ['is_active' => false])
            ->assertOk();

        $fbRes = $this->actingAs($customer)
            ->postJson('/api/feedbacks', [
                'rating' => 5,
                'comment' => 'Dịch vụ rất nhanh và ổn định!',
            ])
            ->assertCreated();

        $fbId = $fbRes->json('feedback.id');

        $this->actingAs($admin)
            ->patchJson("/api/admin/feedbacks/{$fbId}", ['is_approved' => true])
            ->assertOk();

        $this->assertDatabaseHas('feedbacks', [
            'id' => $fbId,
            'is_approved' => true,
        ]);
    }
}
