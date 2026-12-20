<?php

namespace App\Http\Controllers;

use App\Models\Feedback;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FeedbackController extends Controller
{
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['required', 'string', 'min:5', 'max:1000'],
            'order_id' => ['nullable', 'integer'],
        ]);

        $userId = (int) $request->user()->id;
        $orderId = $validated['order_id'] ?? null;

        if ($orderId !== null) {
            $ownsOrder = Order::query()
                ->whereKey($orderId)
                ->where('user_id', $userId)
                ->exists();

            if (!$ownsOrder) {
                throw ValidationException::withMessages([
                    'order_id' => 'Đơn hàng không thuộc tài khoản của bạn.',
                ]);
            }
        }

        $feedback = Feedback::create([
            'user_id' => $userId,
            'order_id' => $orderId,
            'rating' => (int) $validated['rating'],
            'comment' => trim($validated['comment']),
            'is_approved' => false,
        ]);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Cảm ơn bạn đã gửi đánh giá. Quản trị viên sẽ duyệt hiển thị sớm.',
                'feedback' => $feedback,
            ], 201);
        }

        return back()->with('success', 'Đã gửi đánh giá thành công. Đánh giá sẽ hiển thị sau khi được duyệt.');
    }
}

