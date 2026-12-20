<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LocaleController extends Controller
{
    public function update(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'in:vi,en'],
        ]);

        $request->session()->put('locale', $validated['locale']);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['locale' => $validated['locale']]);
        }

        return back();
    }
}

