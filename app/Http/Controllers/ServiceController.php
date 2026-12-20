<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Feedback;
use App\Models\Order;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class ServiceController extends Controller
{
    public function index(Request $request): JsonResponse|InertiaResponse
    {
        $categorySlug = trim((string) $request->query('category', ''));
        $search = trim((string) $request->query('search', ''));

        $activeServices = Service::query()
            ->with(['categoryRecord.parent'])
            ->where('is_active', true)
            ->whereNull('provider_removed_at')
            ->where(function ($q) {
                $q->where('service_type', Service::TYPE_MANUAL)
                    ->orWhereHas('provider', fn ($pq) => $pq->where('is_active', true));
            })
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('display_name_vi', 'like', "%{$search}%")
                        ->orWhere('display_name', 'like', "%{$search}%")
                        ->orWhere('raw_name', 'like', "%{$search}%")
                        ->orWhere('category', 'like', "%{$search}%")
                        ->orWhere('id', $search);
                });
            })
            ->orderBy('service_type', 'desc')
            ->orderBy('price_vnd')
            ->get([
                'id',
                'category_id',
                'service_type',
                'raw_name',
                'display_name',
                'display_name_vi',
                'description_vi',
                'description_en',
                'platform',
                'category',
                'type',
                'price_vnd',
                'min',
                'max',
                'refill',
                'cancel',
            ]);

        $parentCategories = Category::query()
            ->whereNull('parent_id')
            ->where('is_active', true)
            ->with(['children' => fn ($q) => $q->where('is_active', true)->orderBy('sort_order')->orderBy('id')])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $servicesByCategoryId = $activeServices->groupBy('category_id');

        $catalogTree = $parentCategories
            ->map(function (Category $parent) use ($servicesByCategoryId) {
                $subGroups = $parent->children
                    ->map(function (Category $sub) use ($servicesByCategoryId, $parent) {
                        $items = $servicesByCategoryId->get($sub->id, collect());
                        return [
                            'id' => $sub->id,
                            'slug' => $sub->slug,
                            'name_vi' => $sub->name_vi,
                            'name_en' => $sub->name_en,
                            'services' => $items->map(fn (Service $srv) => $this->serializePublicService($srv, $parent->id))->values(),
                        ];
                    })
                    ->filter(fn (array $sub) => $sub['services']->isNotEmpty())
                    ->values();

                // Also include services linked directly to the parent category if any
                $directServices = $servicesByCategoryId->get($parent->id, collect());
                if ($directServices->isNotEmpty()) {
                    $subGroups->prepend([
                        'id' => $parent->id,
                        'slug' => $parent->slug,
                        'name_vi' => $parent->name_vi,
                        'name_en' => $parent->name_en,
                        'services' => $directServices->map(fn (Service $srv) => $this->serializePublicService($srv, $parent->id))->values(),
                    ]);
                }

                $totalCount = $subGroups->sum(fn (array $s) => $s['services']->count());

                return [
                    'id' => $parent->id,
                    'slug' => $parent->slug,
                    'name_vi' => $parent->name_vi,
                    'name_en' => $parent->name_en,
                    'count' => $totalCount,
                    'subcategories' => $subGroups,
                ];
            })
            ->filter(fn (array $group) => $group['count'] > 0)
            ->values();

        // Fallback group for uncategorized active services if any
        $uncategorized = $servicesByCategoryId->get(null, collect());
        if ($uncategorized->isNotEmpty()) {
            $catalogTree->push([
                'id' => 0,
                'slug' => 'other',
                'name_vi' => 'Dịch vụ khác',
                'name_en' => 'Other Services',
                'count' => $uncategorized->count(),
                'subcategories' => [[
                    'id' => 0,
                    'slug' => 'other-general',
                    'name_vi' => 'Tổng hợp',
                    'name_en' => 'General',
                    'services' => $uncategorized->map(fn (Service $srv) => $this->serializePublicService($srv, 0))->values(),
                ]],
            ]);
        }

        $manualServices = $activeServices
            ->where('service_type', Service::TYPE_MANUAL)
            ->map(fn (Service $srv) => $this->serializePublicService(
                $srv,
                $srv->categoryRecord?->parent_id ?? $srv->category_id ?? 0
            ))
            ->values();

        $approvedFeedbacks = Feedback::query()
            ->where('is_approved', true)
            ->with('user:id,name')
            ->latest('id')
            ->limit(9)
            ->get()
            ->map(fn (Feedback $fb) => [
                'id' => $fb->id,
                'user_name' => $fb->user?->name ?? 'Khách hàng',
                'rating' => $fb->rating,
                'comment' => $fb->comment,
                'created_at' => $fb->created_at?->toIso8601String(),
            ]);

        $userOrderOptions = $request->user()
            ? Order::query()
                ->where('user_id', $request->user()->id)
                ->with('service:id,raw_name,display_name,display_name_vi')
                ->latest('id')
                ->limit(15)
                ->get()
                ->map(fn (Order $o) => [
                    'id' => $o->id,
                    'label' => "#{$o->id} · " . ($o->service?->effective_name ?? 'Dịch vụ'),
                ])
            : [];

        $payload = [
            'catalogTree' => $catalogTree,
            'manualServices' => $manualServices,
            'approvedFeedbacks' => $approvedFeedbacks,
            'userOrderOptions' => $userOrderOptions,
            'stats' => [
                'active_services' => $activeServices->count(),
                'active_categories' => $catalogTree->count(),
                'completed_orders' => Order::query()->where('status', Order::STATUS_COMPLETED)->count(),
            ],
            'filters' => [
                'category' => $categorySlug,
                'search' => $search,
            ],
        ];

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json($payload);
        }

        return Inertia::render('Services/Index', $payload);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializePublicService(Service $service, int $parentCategoryId): array
    {
        return [
            'id' => $service->id,
            'category_id' => $service->category_id,
            'parent_category_id' => $parentCategoryId,
            'service_type' => $service->service_type,
            'name_vi' => $service->localizedName('vi'),
            'name_en' => $service->localizedName('en'),
            'description_vi' => $service->description_vi,
            'description_en' => $service->description_en,
            'platform' => $service->platform,
            'category' => $service->category,
            'type' => $service->type,
            'price_vnd' => (float) $service->price_vnd,
            'min' => $service->min,
            'max' => $service->max,
            'refill' => (bool) $service->refill,
            'cancel' => (bool) $service->cancel,
        ];
    }
}
