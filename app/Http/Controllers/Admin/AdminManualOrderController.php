<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminManualOrderController extends Controller
{
    public function update(Request $request, Order $order): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                Rule::in([
                    Order::STATUS_PENDING,
                    Order::STATUS_PROCESSING,
                    Order::STATUS_IN_PROGRESS,
                    Order::STATUS_COMPLETED,
                    Order::STATUS_CANCELED,
                ]),
            ],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        if (!$order->isManual()) {
            return back()->with('error', 'Chỉ có thể cập nhật trực tiếp đơn hàng thủ công.');
        }

        DB::transaction(function () use ($order, $validated) {
            /** @var Order $lockedOrder */
            $lockedOrder = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            $newStatus = $validated['status'];

            $lockedOrder->status = $newStatus;
            if (array_key_exists('admin_note', $validated)) {
                $lockedOrder->admin_note = $validated['admin_note'];
            }
            $lockedOrder->last_synced_at = now();

            if ($newStatus === Order::STATUS_CANCELED && $lockedOrder->refunded_at === null) {
                $refundAmount = max(0.0, round((float) $lockedOrder->total_charge_vnd - (float) $lockedOrder->refunded_vnd, 2));

                if ($refundAmount > 0) {
                    /** @var User|null $lockedUser */
                    $lockedUser = User::query()->whereKey($lockedOrder->user_id)->lockForUpdate()->first();
                    if ($lockedUser) {
                        $before = (float) $lockedUser->balance_vnd;
                        $after = round($before + $refundAmount, 2);
                        $lockedUser->balance_vnd = $after;
                        $lockedUser->save();

                        $lockedOrder->refunded_vnd = $refundAmount;
                        $lockedOrder->refunded_at = now();

                        Transaction::create([
                            'user_id' => $lockedUser->id,
                            'order_id' => $lockedOrder->id,
                            'type' => Transaction::TYPE_ORDER_REFUND,
                            'status' => Transaction::STATUS_COMPLETED,
                            'amount_vnd' => $refundAmount,
                            'balance_before_vnd' => $before,
                            'balance_after_vnd' => $after,
                            'note' => "Hoàn tiền đơn thủ công #{$lockedOrder->id} (Hủy bởi quản trị viên)",
                        ]);
                    }
                }
            }

            $lockedOrder->save();
        });

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => "Đã cập nhật đơn thủ công #{$order->id}.",
                'order' => $order->fresh(),
            ]);
        }

        return back()->with('success', "Đã cập nhật đơn thủ công #{$order->id}.");
    }
}

