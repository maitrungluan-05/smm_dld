<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class AdminAnnouncementController extends Controller
{
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $this->validatePayload($request);

        $announcement = Announcement::create($validated);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Đã tạo thông báo popup.',
                'announcement' => $announcement,
            ], 201);
        }

        return back()->with('success', 'Đã tạo thông báo popup mới.');
    }

    public function update(Request $request, Announcement $announcement): JsonResponse|RedirectResponse
    {
        $validated = $this->validatePayload($request, partial: true);

        $announcement->update($validated);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Đã cập nhật thông báo popup.',
                'announcement' => $announcement->fresh(),
            ]);
        }

        return back()->with('success', 'Đã cập nhật thông báo popup.');
    }

    public function destroy(Request $request, Announcement $announcement): JsonResponse|RedirectResponse
    {
        $announcement->delete();

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => 'Đã xóa thông báo popup.']);
        }

        return back()->with('success', 'Đã xóa thông báo popup.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePayload(Request $request, bool $partial = false): array
    {
        $reqRule = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'title_vi' => [$reqRule, 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'content_vi' => [$reqRule, 'string', 'max:5000'],
            'content_en' => ['nullable', 'string', 'max:5000'],
            'image_url' => ['nullable', 'url', 'max:1000'],
            'button_text' => ['nullable', 'string', 'max:100'],
            'button_url' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
            'show_once_per_session' => ['sometimes', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
        ]);
    }
}

