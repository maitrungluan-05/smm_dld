<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminCategoryController extends Controller
{
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'name_vi' => ['required', 'string', 'max:150'],
            'name_en' => ['required', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:160', 'unique:categories,slug'],
            'icon' => ['nullable', 'string', 'max:64'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $slug = !empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : $this->uniqueSlug($validated['name_en']);

        $category = Category::create([
            'parent_id' => $validated['parent_id'] ?? null,
            'name_vi' => trim($validated['name_vi']),
            'name_en' => trim($validated['name_en']),
            'slug' => $slug,
            'icon' => $validated['icon'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Đã tạo danh mục mới.',
                'category' => $category,
            ], 201);
        }

        return back()->with('success', "Đã tạo danh mục \"{$category->name_vi}\".");
    }

    public function update(Request $request, Category $category): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'parent_id' => ['nullable', 'integer', 'exists:categories,id', Rule::notIn([$category->id])],
            'name_vi' => ['sometimes', 'required', 'string', 'max:150'],
            'name_en' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => ['sometimes', 'required', 'string', 'max:160', Rule::unique('categories', 'slug')->ignore($category->id)],
            'icon' => ['nullable', 'string', 'max:64'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $category->update([
            'parent_id' => array_key_exists('parent_id', $validated) ? $validated['parent_id'] : $category->parent_id,
            'name_vi' => $validated['name_vi'] ?? $category->name_vi,
            'name_en' => $validated['name_en'] ?? $category->name_en,
            'slug' => isset($validated['slug']) ? Str::slug($validated['slug']) : $category->slug,
            'icon' => array_key_exists('icon', $validated) ? $validated['icon'] : $category->icon,
            'sort_order' => $validated['sort_order'] ?? $category->sort_order,
            'is_active' => $validated['is_active'] ?? $category->is_active,
        ]);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Đã cập nhật danh mục.',
                'category' => $category->fresh(),
            ]);
        }

        return back()->with('success', "Đã cập nhật danh mục \"{$category->name_vi}\".");
    }

    public function destroy(Request $request, Category $category): JsonResponse|RedirectResponse
    {
        $name = $category->name_vi;
        $category->delete();

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => "Đã xóa danh mục \"{$name}\"."]);
        }

        return back()->with('success', "Đã xóa danh mục \"{$name}\".");
    }

    private function uniqueSlug(string $base): string
    {
        $slug = Str::slug($base) ?: 'category';
        $candidate = $slug;
        $counter = 1;

        while (Category::query()->where('slug', $candidate)->exists()) {
            $candidate = "{$slug}-{$counter}";
            $counter++;
        }

        return $candidate;
    }
}

