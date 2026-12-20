<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Category;
use App\Models\Feedback;
use App\Models\Order;
use App\Models\Provider;
use App\Models\Service;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class AdminServiceController extends Controller
{
    public function index(Request $request): JsonResponse|InertiaResponse
    {
        $search = trim((string) $request->query('search', ''));
        $onlyActive = $request->query('active', '');
        $categoryIdFilter = $request->query('category_id', '');
        $typeFilter = trim((string) $request->query('service_type', ''));

        $providerId = $request->validate([
            'provider_id' => ['nullable', 'integer', 'min:1', 'exists:providers,id'],
        ])['provider_id'] ?? null;

        $servicesQuery = Service::query()
            ->with([
                'provider:id,name,slug,usd_to_vnd_rate,balance,currency,is_active,last_synced_at',
                'categoryRecord.parent:id,name_vi,name_en',
            ])
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('raw_name', 'like', "%{$search}%")
                        ->orWhere('display_name_vi', 'like', "%{$search}%")
                        ->orWhere('display_name', 'like', "%{$search}%")
                        ->orWhere('category', 'like', "%{$search}%")
                        ->orWhere('external_service_id', 'like', "%{$search}%")
                        ->orWhere('id', $search);
                });
            })
            ->when($onlyActive === '1', fn ($q) => $q->where('is_active', true))
            ->when($onlyActive === '0', fn ($q) => $q->where('is_active', false))
            ->when($providerId, fn ($q) => $q->where('provider_id', $providerId))
            ->when($typeFilter !== '', fn ($q) => $q->where('service_type', $typeFilter))
            ->when($categoryIdFilter !== '' && is_numeric($categoryIdFilter), function ($q) use ($categoryIdFilter) {
                $catId = (int) $categoryIdFilter;
                $childIds = Category::query()->where('parent_id', $catId)->pluck('id')->all();
                $q->whereIn('category_id', array_merge([$catId], $childIds));
            });

        $services = $servicesQuery
            ->orderByDesc('is_active')
            ->orderByDesc('service_type')
            ->orderBy('id')
            ->paginate(40)
            ->withQueryString()
            ->through(fn (Service $service) => [
                'id' => $service->id,
                'service_type' => $service->service_type,
                'category_id' => $service->category_id,
                'category_label' => $service->categoryRecord
                    ? ($service->categoryRecord->parent
                        ? "{$service->categoryRecord->parent->name_vi} / {$service->categoryRecord->name_vi}"
                        : $service->categoryRecord->name_vi)
                    : $service->platform,
                'provider_name' => $service->provider?->name,
                'provider_slug' => $service->provider?->slug,
                'usd_to_vnd_rate' => (float) ($service->provider?->usd_to_vnd_rate ?? 26000),
                'external_service_id' => $service->external_service_id,
                'raw_name' => $service->raw_name,
                'display_name_vi' => $service->display_name_vi ?? $service->display_name,
                'description_vi' => $service->description_vi,
                'description_en' => $service->description_en,
                'platform' => $service->platform,
                'category' => $service->category,
                'provider_rate_usd' => (float) $service->provider_rate_usd,
                'markup_percent' => (float) $service->markup_percent,
                'fixed_price_vnd' => $service->fixed_price_vnd !== null ? (float) $service->fixed_price_vnd : null,
                'price_vnd' => (float) $service->price_vnd,
                'min' => $service->min,
                'max' => $service->max,
                'refill' => (bool) $service->refill,
                'cancel' => (bool) $service->cancel,
                'is_active' => (bool) $service->is_active,
                'provider_removed_at' => $service->provider_removed_at?->toIso8601String(),
            ]);

        $categories = Category::query()
            ->whereNull('parent_id')
            ->with(['children' => fn ($q) => $q->withCount('services')->orderBy('sort_order')->orderBy('id')])
            ->withCount('services')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Category $parent) => [
                'id' => $parent->id,
                'parent_id' => null,
                'name_vi' => $parent->name_vi,
                'name_en' => $parent->name_en,
                'slug' => $parent->slug,
                'icon' => $parent->icon,
                'sort_order' => $parent->sort_order,
                'is_active' => (bool) $parent->is_active,
                'services_count' => $parent->services_count + $parent->children->sum('services_count'),
                'children' => $parent->children->map(fn (Category $sub) => [
                    'id' => $sub->id,
                    'parent_id' => $sub->parent_id,
                    'name_vi' => $sub->name_vi,
                    'name_en' => $sub->name_en,
                    'slug' => $sub->slug,
                    'icon' => $sub->icon,
                    'sort_order' => $sub->sort_order,
                    'is_active' => (bool) $sub->is_active,
                    'services_count' => $sub->services_count,
                ])->values(),
            ]);

        $providers = Provider::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'api_url', 'api_key', 'currency', 'usd_to_vnd_rate', 'balance', 'is_active', 'last_synced_at'])
            ->map(fn (Provider $provider) => [
                'id' => $provider->id,
                'name' => $provider->name,
                'slug' => $provider->slug,
                'api_url' => $provider->api_url,
                'has_api_key' => filled($provider->api_key),
                'currency' => $provider->currency,
                'usd_to_vnd_rate' => (float) $provider->usd_to_vnd_rate,
                'balance' => $provider->balance !== null ? (float) $provider->balance : null,
                'is_active' => (bool) $provider->is_active,
                'last_synced_at' => $provider->last_synced_at?->toIso8601String(),
            ]);

        $deposits = Transaction::query()
            ->where('type', Transaction::TYPE_DEPOSIT)
            ->with(['user:id,name,email,balance_vnd'])
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->latest('id')
            ->limit(50)
            ->get()
            ->map(fn (Transaction $tx) => [
                'id' => $tx->id,
                'reference_code' => $tx->reference_code,
                'amount_vnd' => (float) $tx->amount_vnd,
                'status' => $tx->status,
                'note' => $tx->note,
                'user' => $tx->user ? [
                    'id' => $tx->user->id,
                    'name' => $tx->user->name,
                    'email' => $tx->user->email,
                    'balance_vnd' => (float) $tx->user->balance_vnd,
                ] : null,
                'created_at' => $tx->created_at?->toIso8601String(),
                'approved_at' => $tx->approved_at?->toIso8601String(),
            ]);

        $manualOrders = Order::query()
            ->where('order_type', Order::ORDER_TYPE_MANUAL)
            ->with(['user:id,name,email', 'service:id,raw_name,display_name,display_name_vi'])
            ->orderByRaw("CASE WHEN status IN ('Pending', 'Processing', 'In progress') THEN 0 ELSE 1 END")
            ->latest('id')
            ->limit(60)
            ->get()
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'service_name' => $order->service?->effective_name ?? 'Dịch vụ thủ công',
                'user_name' => $order->user?->name ?? '—',
                'user_email' => $order->user?->email ?? '—',
                'link' => $order->link,
                'quantity' => $order->quantity,
                'total_charge_vnd' => (float) $order->total_charge_vnd,
                'refunded_vnd' => (float) $order->refunded_vnd,
                'status' => $order->status,
                'customer_note' => $order->customer_note,
                'admin_note' => $order->admin_note,
                'created_at' => $order->created_at?->toIso8601String(),
            ]);

        $announcements = Announcement::query()
            ->latest('id')
            ->get()
            ->map(fn (Announcement $a) => [
                'id' => $a->id,
                'title_vi' => $a->title_vi,
                'title_en' => $a->title_en,
                'content_vi' => $a->content_vi,
                'content_en' => $a->content_en,
                'image_url' => $a->image_url,
                'button_text' => $a->button_text,
                'button_url' => $a->button_url,
                'is_active' => (bool) $a->is_active,
                'show_once_per_session' => (bool) $a->show_once_per_session,
                'starts_at' => $a->starts_at?->format('Y-m-d\TH:i'),
                'ends_at' => $a->ends_at?->format('Y-m-d\TH:i'),
            ]);

        $feedbacks = Feedback::query()
            ->with(['user:id,name,email', 'order:id'])
            ->latest('id')
            ->limit(60)
            ->get()
            ->map(fn (Feedback $fb) => [
                'id' => $fb->id,
                'user_name' => $fb->user?->name ?? '—',
                'user_email' => $fb->user?->email ?? '—',
                'order_id' => $fb->order_id,
                'rating' => $fb->rating,
                'comment' => $fb->comment,
                'is_approved' => (bool) $fb->is_approved,
                'created_at' => $fb->created_at?->toIso8601String(),
            ]);

        $payload = [
            'services' => $services,
            'categories' => $categories,
            'providers' => $providers,
            'deposits' => $deposits,
            'manualOrders' => $manualOrders,
            'announcements' => $announcements,
            'feedbacks' => $feedbacks,
            'filters' => [
                'search' => $search,
                'active' => $onlyActive,
                'category_id' => $categoryIdFilter,
                'service_type' => $typeFilter,
                'provider_id' => $providerId,
            ],
        ];

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'services' => $services,
                'categories' => $categories,
                'providers' => $providers,
            ]);
        }

        return Inertia::render('Admin/Dashboard', $payload);
    }

    public function storeManual(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'display_name_vi' => ['required', 'string', 'max:500'],
            'raw_name' => ['required', 'string', 'max:500'],
            'description_vi' => ['nullable', 'string', 'max:3000'],
            'description_en' => ['nullable', 'string', 'max:3000'],
            'price_vnd' => ['required', 'numeric', 'min:1000', 'max:100000000'],
            'min' => ['required', 'integer', 'min:1', 'max:1000000'],
            'max' => ['required', 'integer', 'min:1', 'max:10000000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if ($validated['max'] < $validated['min']) {
            throw ValidationException::withMessages([
                'max' => 'Số lượng tối đa phải lớn hơn hoặc bằng tối thiểu.',
            ]);
        }

        /** @var Category $category */
        $category = Category::with('parent')->findOrFail($validated['category_id']);
        $platformName = $category->parent?->name_en ?? $category->name_en;

        $service = Service::create([
            'provider_id' => null,
            'category_id' => $category->id,
            'service_type' => Service::TYPE_MANUAL,
            'external_service_id' => null,
            'raw_name' => trim($validated['raw_name']),
            'display_name' => trim($validated['display_name_vi']),
            'display_name_vi' => trim($validated['display_name_vi']),
            'description_vi' => $validated['description_vi'] ?? null,
            'description_en' => $validated['description_en'] ?? null,
            'platform' => $platformName,
            'category' => $category->name_vi,
            'type' => 'Manual',
            'provider_rate_usd' => 0,
            'markup_percent' => 0,
            'fixed_price_vnd' => round((float) $validated['price_vnd'], 2),
            'price_vnd' => round((float) $validated['price_vnd'], 2),
            'min' => (int) $validated['min'],
            'max' => (int) $validated['max'],
            'refill' => false,
            'cancel' => false,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Đã tạo dịch vụ thủ công mới.',
                'service' => $service,
            ], 201);
        }

        return back()->with('success', "Đã tạo dịch vụ thủ công \"{$service->effective_name}\".");
    }

    public function update(Request $request, Service $service): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'is_active' => ['sometimes', 'boolean'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'display_name_vi' => ['nullable', 'string', 'max:500'],
            'raw_name' => ['sometimes', 'string', 'max:500'],
            'description_vi' => ['nullable', 'string', 'max:3000'],
            'description_en' => ['nullable', 'string', 'max:3000'],
            'markup_percent' => ['sometimes', 'numeric', 'min:0', 'max:10000'],
            'fixed_price_vnd' => ['nullable', 'numeric', 'min:0', 'max:100000000'],
            'price_vnd' => ['sometimes', 'numeric', 'min:0', 'max:100000000'],
        ]);

        if (array_key_exists('is_active', $validated) && $validated['is_active'] && $service->provider_removed_at !== null) {
            throw ValidationException::withMessages([
                'is_active' => 'Dịch vụ này đã bị đối tác gỡ bỏ, không thể bật lại.',
            ]);
        }

        $categoryId = array_key_exists('category_id', $validated)
            ? $validated['category_id']
            : $service->category_id;

        $platformName = $service->platform;
        if ($categoryId) {
            $cat = Category::with('parent')->find($categoryId);
            if ($cat) {
                $platformName = $cat->parent?->name_en ?? $cat->name_en;
            }
        }

        $isManual = $service->service_type === Service::TYPE_MANUAL || $service->provider_id === null;

        if ($isManual) {
            $manualPrice = array_key_exists('price_vnd', $validated)
                ? round((float) $validated['price_vnd'], 2)
                : (array_key_exists('fixed_price_vnd', $validated) && $validated['fixed_price_vnd'] !== null
                    ? round((float) $validated['fixed_price_vnd'], 2)
                    : (float) $service->price_vnd);

            $displayVi = array_key_exists('display_name_vi', $validated)
                ? ($validated['display_name_vi'] ?: null)
                : ($service->display_name_vi ?? $service->display_name);

            $service->update([
                'is_active' => $validated['is_active'] ?? $service->is_active,
                'category_id' => $categoryId,
                'platform' => $platformName,
                'raw_name' => $validated['raw_name'] ?? $service->raw_name,
                'display_name' => $displayVi,
                'display_name_vi' => $displayVi,
                'description_vi' => array_key_exists('description_vi', $validated) ? $validated['description_vi'] : $service->description_vi,
                'description_en' => array_key_exists('description_en', $validated) ? $validated['description_en'] : $service->description_en,
                'fixed_price_vnd' => $manualPrice,
                'price_vnd' => $manualPrice,
            ]);
        } else {
            $service->loadMissing('provider');
            $usdRate = (float) ($service->provider?->usd_to_vnd_rate ?? config('smm.default_usd_to_vnd_rate', 26000));

            $markupPercent = array_key_exists('markup_percent', $validated)
                ? (float) $validated['markup_percent']
                : (float) $service->markup_percent;

            $fixedPriceVnd = array_key_exists('fixed_price_vnd', $validated)
                ? ($validated['fixed_price_vnd'] !== null && (float) $validated['fixed_price_vnd'] > 0 ? (float) $validated['fixed_price_vnd'] : null)
                : ($service->fixed_price_vnd !== null ? (float) $service->fixed_price_vnd : null);

            $computedPrice = Service::computePriceVnd(
                (float) $service->provider_rate_usd,
                $usdRate,
                $markupPercent,
                $fixedPriceVnd
            );

            $displayVi = array_key_exists('display_name_vi', $validated)
                ? ($validated['display_name_vi'] ?: null)
                : ($service->display_name_vi ?? $service->display_name);

            $service->update([
                'is_active' => $validated['is_active'] ?? $service->is_active,
                'category_id' => $categoryId,
                'platform' => $platformName,
                'display_name' => $displayVi,
                'display_name_vi' => $displayVi,
                'markup_percent' => $markupPercent,
                'fixed_price_vnd' => $fixedPriceVnd,
                'price_vnd' => $computedPrice,
            ]);
        }

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => "Đã cập nhật dịch vụ #{$service->id}.",
                'service' => $service->fresh(),
            ]);
        }

        return back()->with('success', "Đã cập nhật dịch vụ #{$service->id}.");
    }

    public function bulkMarkup(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'markup_percent' => ['required', 'numeric', 'min:0', 'max:10000'],
            'provider_id' => ['nullable', 'integer', 'min:1', 'exists:providers,id'],
            'clear_fixed' => ['sometimes', 'boolean'],
        ]);

        /** @var Category $category */
        $category = Category::with('children')->findOrFail($validated['category_id']);
        $targetCategoryIds = array_merge([$category->id], $category->children->pluck('id')->all());
        $markup = (float) $validated['markup_percent'];
        $clearFixed = (bool) ($validated['clear_fixed'] ?? false);

        $updatedCount = 0;

        DB::transaction(function () use ($validated, $targetCategoryIds, $markup, $clearFixed, &$updatedCount) {
            Service::query()
                ->with('provider')
                ->where('service_type', Service::TYPE_API)
                ->when($validated['provider_id'] ?? null, fn ($q, $id) => $q->where('provider_id', $id))
                ->whereIn('category_id', $targetCategoryIds)
                ->chunkById(200, function ($services) use ($markup, $clearFixed, &$updatedCount) {
                    foreach ($services as $service) {
                        $usdRate = (float) ($service->provider?->usd_to_vnd_rate ?? config('smm.default_usd_to_vnd_rate', 26000));
                        $fixedPrice = $clearFixed
                            ? null
                            : ($service->fixed_price_vnd !== null ? (float) $service->fixed_price_vnd : null);

                        $newPrice = Service::computePriceVnd(
                            (float) $service->provider_rate_usd,
                            $usdRate,
                            $markup,
                            $fixedPrice
                        );

                        $service->update([
                            'markup_percent' => $markup,
                            'fixed_price_vnd' => $fixedPrice,
                            'price_vnd' => $newPrice,
                        ]);
                        $updatedCount++;
                    }
                });
        });

        $message = "Đã áp dụng mức lãi {$markup}% cho {$updatedCount} dịch vụ trong \"{$category->name_vi}\".";

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => $message, 'updated_count' => $updatedCount]);
        }

        return back()->with('success', $message);
    }

    public function sync(Request $request): JsonResponse|RedirectResponse
    {
        $exitCode = Artisan::call('smm:sync-services');
        $output = trim(Artisan::output());

        if ($exitCode !== 0) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['message' => 'Đồng bộ thất bại.', 'output' => $output], 500);
            }

            return back()->with('error', 'Đồng bộ dịch vụ gặp lỗi: ' . $output);
        }

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => 'Đã đồng bộ dịch vụ từ đối tác.', 'output' => $output]);
        }

        return back()->with('success', 'Đã đồng bộ dịch vụ từ đối tác.');
    }

    public function remap(Request $request): JsonResponse|RedirectResponse
    {
        Artisan::call('smm:remap-categories');
        $output = trim(Artisan::output());

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => 'Đã chuẩn hóa lại phân loại danh mục 2 cấp.', 'output' => $output]);
        }

        return back()->with('success', 'Đã tự động phân loại lại danh mục 2 cấp cho toàn bộ dịch vụ.');
    }
}
