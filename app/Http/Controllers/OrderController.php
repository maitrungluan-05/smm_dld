<?php

namespace App\Http\Controllers;

use App\Exceptions\SmmApiException;
use App\Models\Order;
use App\Models\Service;
use App\Models\Transaction;
use App\Models\User;
use App\Services\SmmApiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse|InertiaResponse
    {
        $statusFilter = trim((string) $request->query('status', ''));
        $search = trim((string) $request->query('search', ''));

        $orders = Order::query()
            ->where('user_id', $request->user()->id)
            ->with(['service:id,raw_name,display_name,display_name_vi,platform,category,service_type,refill,cancel'])
            ->when($statusFilter !== '' && $statusFilter !== 'Tất cả', fn ($q) => $q->where('status', $statusFilter))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('link', 'like', "%{$search}%")
                        ->orWhere('external_order_id', 'like', "%{$search}%")
                        ->orWhere('id', $search);
                });
            })
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(function (Order $order) {
                return [
                    'id' => $order->id,
                    'order_type' => $order->order_type,
                    'external_order_id' => $order->external_order_id,
                    'service_name_vi' => $order->service?->localizedName('vi') ?? 'Dịch vụ #' . $order->service_id,
                    'service_name_en' => $order->service?->localizedName('en') ?? 'Service #' . $order->service_id,
                    'platform' => $order->service?->platform ?? 'Other',
                    'link' => $order->link,
                    'quantity' => $order->quantity,
                    'runs' => $order->runs,
                    'interval' => $order->interval,
                    'unit_price_vnd' => (float) $order->unit_price_vnd,
                    'total_charge_vnd' => (float) $order->total_charge_vnd,
                    'refunded_vnd' => (float) $order->refunded_vnd,
                    'start_count' => $order->start_count,
                    'remains' => $order->remains,
                    'status' => $order->status,
                    'customer_note' => $order->customer_note,
                    'admin_note' => $order->admin_note,
                    'can_refill' => $order->order_type === Order::ORDER_TYPE_API
                        && (bool) ($order->service?->refill)
                        && $order->status === Order::STATUS_COMPLETED
                        && $order->external_order_id !== null
                        && $order->refill_id === null,
                    'can_cancel' => $order->order_type === Order::ORDER_TYPE_API
                        && (bool) ($order->service?->cancel)
                        && in_array($order->status, Order::ACTIVE_SYNC_STATUSES, true)
                        && $order->external_order_id !== null,
                    'refill_id' => $order->refill_id,
                    'refill_status' => $order->refill_status,
                    'last_error' => $order->last_error,
                    'created_at' => $order->created_at?->toIso8601String(),
                    'last_synced_at' => $order->last_synced_at?->toIso8601String(),
                ];
            });

        $payload = [
            'orders' => $orders,
            'filters' => [
                'status' => $statusFilter,
                'search' => $search,
            ],
        ];

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json($payload);
        }

        return Inertia::render('Orders/Index', $payload);
    }

    public function store(Request $request, SmmApiService $smmApi): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'service_id' => ['required', 'integer', 'exists:services,id'],
            'link' => ['required', 'string', 'max:2000'],
            'quantity' => ['required', 'integer', 'min:1'],
            'runs' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'interval' => ['nullable', 'integer', 'min:1', 'max:10080'],
            'customer_note' => ['nullable', 'string', 'max:1000'],
        ], [
            'quantity.min' => 'Số lượng phải lớn hơn 0.',
        ]);

        /** @var Service|null $service */
        $service = Service::query()
            ->with('provider')
            ->whereKey($validated['service_id'])
            ->where('is_active', true)
            ->whereNull('provider_removed_at')
            ->where(function ($q) {
                $q->where('service_type', Service::TYPE_MANUAL)
                    ->orWhereHas('provider', fn ($pq) => $pq->where('is_active', true));
            })
            ->first();

        if (!$service) {
            throw ValidationException::withMessages([
                'service_id' => 'Dịch vụ hiện không khả dụng hoặc đã tạm ngưng.',
            ]);
        }

        $isManual = $service->service_type === Service::TYPE_MANUAL || $service->provider_id === null;

        if (!$isManual && !filter_var($validated['link'], FILTER_VALIDATE_URL)) {
            throw ValidationException::withMessages([
                'link' => 'Liên kết không hợp lệ (cần đầy đủ https://...).',
            ]);
        }

        if (!$isManual && !$service->provider) {
            throw ValidationException::withMessages([
                'service_id' => 'Nhà cung cấp dịch vụ không khả dụng.',
            ]);
        }

        $quantity = (int) $validated['quantity'];
        if ($quantity < $service->min || $quantity > $service->max) {
            throw ValidationException::withMessages([
                'quantity' => "Số lượng phải nằm trong khoảng {$service->min} đến {$service->max}.",
            ]);
        }

        $runs = (!$isManual && isset($validated['runs'])) ? (int) $validated['runs'] : null;
        $interval = (!$isManual && isset($validated['interval'])) ? (int) $validated['interval'] : null;
        $billableQuantity = $runs ? ($quantity * $runs) : $quantity;

        // Strictly compute total price on the backend from DB service unit price.
        // For manual fixed services (e.g., min=1, max=1), price_vnd is priced per 1,000 if >1 or flat per unit?
        // Keep uniform formula: for manual services where max === 1 and min === 1, treat price_vnd as flat package price; otherwise per 1,000.
        $unitPriceVnd = (float) $service->price_vnd;
        $totalChargeVnd = ($isManual && $service->min === 1 && $service->max === 1)
            ? round($unitPriceVnd * $billableQuantity, 2)
            : round(($billableQuantity / 1000) * $unitPriceVnd, 2);

        if ($totalChargeVnd <= 0) {
            throw ValidationException::withMessages([
                'service_id' => 'Đơn giá dịch vụ chưa hợp lệ. Vui lòng liên hệ quản trị viên.',
            ]);
        }

        $userId = (int) $request->user()->id;
        $serviceId = (int) $service->id;

        $result = DB::transaction(function () use (
            $userId,
            $serviceId,
            $validated,
            $quantity,
            $runs,
            $interval,
            $billableQuantity
        ) {
            /** @var Service $service */
            $service = Service::query()->with('provider')->whereKey($serviceId)->lockForUpdate()->firstOrFail();
            $isManual = $service->service_type === Service::TYPE_MANUAL || $service->provider_id === null;

            if (!$service->is_active || $service->provider_removed_at !== null
                || (!$isManual && (!$service->provider || !$service->provider->is_active))) {
                throw ValidationException::withMessages(['service_id' => 'Service is no longer available.']);
            }

            if ($quantity < $service->min || $quantity > $service->max) {
                throw ValidationException::withMessages([
                    'quantity' => "Quantity must be between {$service->min} and {$service->max}.",
                ]);
            }

            $unitPriceVnd = (float) $service->price_vnd;
            $totalChargeVnd = ($isManual && $service->min === 1 && $service->max === 1)
                ? round($unitPriceVnd * $billableQuantity, 2)
                : round(($billableQuantity / 1000) * $unitPriceVnd, 2);

            if ($totalChargeVnd <= 0) {
                throw ValidationException::withMessages(['service_id' => 'Service price is not valid.']);
            }

            /** @var User $lockedUser */
            $lockedUser = User::query()->whereKey($userId)->lockForUpdate()->firstOrFail();

            $balanceBefore = (float) $lockedUser->balance_vnd;
            if ($balanceBefore < $totalChargeVnd) {
                throw ValidationException::withMessages([
                    'balance' => 'Số dư ví không đủ (' . number_format($balanceBefore, 0, ',', '.') . 'đ / cần ' . number_format($totalChargeVnd, 0, ',', '.') . 'đ). Vui lòng nạp thêm qua VietQR.',
                ]);
            }

            $balanceAfter = round($balanceBefore - $totalChargeVnd, 2);
            $lockedUser->balance_vnd = $balanceAfter;
            $lockedUser->save();

            $createdOrder = Order::create([
                'user_id' => $lockedUser->id,
                'service_id' => $service->id,
                'provider_id' => $isManual ? null : $service->provider_id,
                'order_type' => $isManual ? Order::ORDER_TYPE_MANUAL : Order::ORDER_TYPE_API,
                'link' => trim($validated['link']),
                'quantity' => $quantity,
                'runs' => $runs,
                'interval' => $interval,
                'unit_price_vnd' => $unitPriceVnd,
                'total_charge_vnd' => $totalChargeVnd,
                'status' => Order::STATUS_PENDING,
                'customer_note' => isset($validated['customer_note']) ? trim((string) $validated['customer_note']) : null,
            ]);

            Transaction::create([
                'user_id' => $lockedUser->id,
                'order_id' => $createdOrder->id,
                'type' => Transaction::TYPE_ORDER_CHARGE,
                'status' => Transaction::STATUS_COMPLETED,
                'amount_vnd' => -$totalChargeVnd,
                'balance_before_vnd' => $balanceBefore,
                'balance_after_vnd' => $balanceAfter,
                'note' => "Thanh toán đơn #{$createdOrder->id} - {$service->effective_name}",
            ]);

            return compact('createdOrder', 'service', 'isManual', 'totalChargeVnd');
        });

        /** @var Order $order */
        $order = $result['createdOrder'];
        /** @var Service $service */
        $service = $result['service'];
        $isManual = (bool) $result['isManual'];
        $totalChargeVnd = (float) $result['totalChargeVnd'];

        if ($isManual) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'message' => "Đã gửi yêu cầu dịch vụ thủ công #{$order->id}. Quản trị viên sẽ tiếp nhận và xử lý.",
                    'order' => $order->fresh(),
                ], 201);
            }

            return redirect()->route('orders.index')->with(
                'success',
                "Đã tạo đơn thủ công #{$order->id}. Quản trị viên sẽ kiểm tra và xử lý cho bạn."
            );
        }

        try {
            $providerResponse = $smmApi->forProvider($service->provider)->addOrder(
                (string) $service->external_service_id,
                $order->link,
                $order->quantity,
                array_filter([
                    'runs' => $order->runs,
                    'interval' => $order->interval,
                ], static fn ($v) => $v !== null)
            );

            $order->update([
                'external_order_id' => (string) $providerResponse['order'],
            ]);
        } catch (SmmApiException $e) {
            Log::error("Order #{$order->id} upstream dispatch failed: {$e->getMessage()}");

            $this->refundFailedDispatch($order->id, $userId, $totalChargeVnd, $e->getMessage());

            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'message' => 'Không thể gửi đơn lên máy chủ đối tác. Tiền đã được hoàn lại tự động vào ví.',
                    'error' => $e->getMessage(),
                ], 502);
            }

            return back()->with('error', 'Không thể gửi đơn lên máy chủ đối tác. Tiền đã được hoàn lại tự động vào ví.');
        }

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => "Đã tạo đơn #{$order->id} thành công.",
                'order' => $order->fresh(),
            ], 201);
        }

        return redirect()->route('orders.index')->with('success', "Đã tạo đơn #{$order->id} thành công.");
    }

    public function refill(Request $request, Order $order, SmmApiService $smmApi): JsonResponse|RedirectResponse
    {
        if ($order->user_id !== $request->user()->id) {
            abort(403);
        }

        $order->loadMissing(['service', 'provider']);

        if ($order->isManual() || !$order->service?->refill || !$order->external_order_id || !$order->provider) {
            return $this->respondError($request, 'Đơn hàng này không hỗ trợ bảo hành (refill).', 422);
        }

        try {
            $res = $smmApi->forProvider($order->provider)->refill($order->external_order_id);
            $order->update([
                'refill_id' => isset($res['refill']) ? (string) $res['refill'] : $order->refill_id,
                'refill_status' => 'Pending',
            ]);
        } catch (SmmApiException $e) {
            return $this->respondError($request, 'Yêu cầu bảo hành thất bại: ' . $e->getMessage(), 502);
        }

        return $this->respondSuccess($request, "Đã gửi yêu cầu bảo hành cho đơn #{$order->id}.");
    }

    public function cancel(Request $request, Order $order, SmmApiService $smmApi): JsonResponse|RedirectResponse
    {
        if ($order->user_id !== $request->user()->id) {
            abort(403);
        }

        $order->loadMissing(['service', 'provider']);

        if ($order->isManual() || !$order->service?->cancel || !$order->external_order_id || !$order->provider) {
            return $this->respondError($request, 'Đơn hàng này không hỗ trợ hủy.', 422);
        }

        try {
            $smmApi->forProvider($order->provider)->cancel($order->external_order_id);
            $order->update(['last_synced_at' => now()]);
        } catch (SmmApiException $e) {
            return $this->respondError($request, 'Yêu cầu hủy đơn thất bại: ' . $e->getMessage(), 502);
        }

        return $this->respondSuccess($request, "Đã gửi yêu cầu hủy đơn #{$order->id}. Hệ thống sẽ đồng bộ và hoàn tiền nếu được chấp nhận.");
    }

    private function refundFailedDispatch(int $orderId, int $userId, float $amountVnd, string $errorMessage): void
    {
        DB::transaction(function () use ($orderId, $userId, $amountVnd, $errorMessage) {
            /** @var Order|null $lockedOrder */
            $lockedOrder = Order::query()->whereKey($orderId)->lockForUpdate()->first();
            if (!$lockedOrder || $lockedOrder->refunded_at !== null) {
                return;
            }

            /** @var User $lockedUser */
            $lockedUser = User::query()->whereKey($userId)->lockForUpdate()->firstOrFail();

            $before = (float) $lockedUser->balance_vnd;
            $after = round($before + $amountVnd, 2);

            $lockedUser->balance_vnd = $after;
            $lockedUser->save();

            $lockedOrder->update([
                'status' => Order::STATUS_FAILED,
                'refunded_vnd' => $amountVnd,
                'refunded_at' => now(),
                'last_error' => $errorMessage,
            ]);

            Transaction::create([
                'user_id' => $lockedUser->id,
                'order_id' => $lockedOrder->id,
                'type' => Transaction::TYPE_ORDER_REFUND,
                'status' => Transaction::STATUS_COMPLETED,
                'amount_vnd' => $amountVnd,
                'balance_before_vnd' => $before,
                'balance_after_vnd' => $after,
                'note' => "Hoàn tiền tự động do lỗi gửi đơn #{$lockedOrder->id}",
            ]);
        });
    }

    private function respondSuccess(Request $request, string $message): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => $message]);
        }

        return back()->with('success', $message);
    }

    private function respondError(Request $request, string $message, int $status): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => $message], $status);
        }

        return back()->with('error', $message);
    }
}
