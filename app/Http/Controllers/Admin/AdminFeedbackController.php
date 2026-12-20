<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class AdminFeedbackController extends Controller
{
    public function update(Request $request, Feedback $feedback): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'is_approved' => ['required', 'boolean'],
        ]);

        $feedback->update([
            'is_approved' => (bool) $validated['is_approved'],
        ]);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Đã cập nhật trạng thái đánh giá.',
                'feedback' => $feedback->fresh(),
            ]);
        }

        return back()->with('success', $feedback->is_approved ? 'Đã duyệt hiển thị đánh giá.' : 'Đã ẩn đánh giá.');
    }

    public function destroy(Request $request, Feedback $feedback): JsonResponse|RedirectResponse
    {
        $feedback->delete();

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => 'Đã xóa đánh giá.']);
        }

        return back()->with('success', 'Đã xóa đánh giá.');
    }
}

