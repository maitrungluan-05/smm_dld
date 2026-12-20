<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Provider;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminProviderController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateProvider($request);
        Provider::create($validated);

        return back()->with('success', 'Provider created successfully.');
    }

    public function update(Request $request, Provider $provider): RedirectResponse
    {
        $validated = $this->validateProvider($request, $provider);
        if (blank($validated['api_key'] ?? null)) {
            unset($validated['api_key']);
        }

        $provider->update($validated);

        return back()->with('success', 'Provider updated successfully.');
    }

    public function destroy(Provider $provider): RedirectResponse
    {
        if ($provider->services()->exists() || $provider->orders()->exists()) {
            $provider->update(['is_active' => false]);

            return back()->with('success', 'Provider has related history and was disabled instead of deleted.');
        }

        $provider->delete();

        return back()->with('success', 'Provider deleted successfully.');
    }

    /** @return array<string, mixed> */
    private function validateProvider(Request $request, ?Provider $provider = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'alpha_dash', 'max:100', Rule::unique('providers', 'slug')->ignore($provider?->id)],
            'api_url' => ['required', 'url', 'starts_with:https://', 'max:1000'],
            'api_key' => [$provider ? 'nullable' : 'required', 'string', 'max:2000'],
            'currency' => ['required', 'string', 'max:10'],
            'usd_to_vnd_rate' => ['required', 'numeric', 'min:1', 'max:1000000'],
            'is_active' => ['required', 'boolean'],
        ]);
    }
}
