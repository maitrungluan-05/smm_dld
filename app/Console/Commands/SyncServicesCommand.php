<?php

namespace App\Console\Commands;

use App\Exceptions\SmmApiException;
use App\Models\Provider;
use App\Models\Service;
use App\Services\CategoryMapper;
use App\Services\SmmApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SyncServicesCommand extends Command
{
    protected $signature = 'smm:sync-services {--provider= : Sync a single provider by slug or ID}';

    protected $description = 'Sync services and balances from active SMM providers without overwriting curated labels, categories, or activation flags.';

    public function handle(SmmApiService $smmApi, CategoryMapper $categoryMapper): int
    {
        $query = Provider::query()->where('is_active', true);

        if ($filter = $this->option('provider')) {
            $query->where(function ($q) use ($filter) {
                $q->where('slug', $filter);
                if (is_numeric($filter)) {
                    $q->orWhere('id', (int) $filter);
                }
            });
        }

        $providers = $query->get();

        if ($providers->isEmpty()) {
            $this->warn('No matching active providers found.');

            return self::SUCCESS;
        }

        $hasFailures = false;

        foreach ($providers as $provider) {
            try {
                $client = $smmApi->forProvider($provider);

                $this->syncProviderBalance($client, $provider);

                $remoteServices = $client->services();
                $seenExternalIds = [];
                $createdCount = 0;
                $updatedCount = 0;

                DB::transaction(function () use ($provider, $remoteServices, $categoryMapper, &$seenExternalIds, &$createdCount, &$updatedCount) {
                    $existingServices = Service::query()
                        ->where('provider_id', $provider->id)
                        ->where('service_type', Service::TYPE_API)
                        ->get()
                        ->keyBy('external_service_id');

                    $usdRate = (float) ($provider->usd_to_vnd_rate ?: config('smm.default_usd_to_vnd_rate', 26000));
                    $defaultMarkup = (float) config('smm.default_markup_percent', 25);

                    foreach ($remoteServices as $item) {
                        $externalId = trim((string) ($item['service'] ?? ''));
                        if ($externalId === '') {
                            continue;
                        }

                        $seenExternalIds[] = $externalId;

                        $rawName = mb_substr((string) ($item['name'] ?? "Service #{$externalId}"), 0, 500);
                        $category = mb_substr((string) ($item['category'] ?? 'General'), 0, 255);
                        $type = mb_substr((string) ($item['type'] ?? 'Default'), 0, 64);
                        $rateUsd = max(0.0, (float) ($item['rate'] ?? 0));
                        $min = max(1, (int) ($item['min'] ?? 1));
                        $max = max($min, (int) ($item['max'] ?? $min));
                        $refill = filter_var($item['refill'] ?? false, FILTER_VALIDATE_BOOLEAN);
                        $cancel = filter_var($item['cancel'] ?? false, FILTER_VALIDATE_BOOLEAN);

                        /** @var Service|null $existing */
                        $existing = $existingServices->get($externalId);

                        if ($existing) {
                            $fixedPrice = $existing->fixed_price_vnd !== null ? (float) $existing->fixed_price_vnd : null;
                            $priceVnd = Service::computePriceVnd(
                                $rateUsd,
                                $usdRate,
                                (float) $existing->markup_percent,
                                $fixedPrice
                            );

                            $resolvedCategoryId = $existing->category_id;
                            $resolvedPlatform = $existing->platform;

                            if ($resolvedCategoryId === null) {
                                $resolved = $categoryMapper->resolveForService($category, $rawName);
                                $resolvedCategoryId = $resolved['sub']->id;
                                $resolvedPlatform = $resolved['parent']->name_en;
                            }

                            $existing->update([
                                'raw_name' => $rawName,
                                'category' => $category,
                                'category_id' => $resolvedCategoryId,
                                'platform' => $resolvedPlatform,
                                'type' => $type,
                                'provider_rate_usd' => $rateUsd,
                                'price_vnd' => $priceVnd,
                                'min' => $min,
                                'max' => $max,
                                'refill' => $refill,
                                'cancel' => $cancel,
                                'provider_removed_at' => null,
                            ]);
                            $updatedCount++;
                        } else {
                            $priceVnd = Service::computePriceVnd($rateUsd, $usdRate, $defaultMarkup, null);
                            $resolved = $categoryMapper->resolveForService($category, $rawName);

                            Service::create([
                                'provider_id' => $provider->id,
                                'category_id' => $resolved['sub']->id,
                                'service_type' => Service::TYPE_API,
                                'external_service_id' => $externalId,
                                'raw_name' => $rawName,
                                'display_name' => null,
                                'display_name_vi' => null,
                                'platform' => $resolved['parent']->name_en,
                                'category' => $category,
                                'type' => $type,
                                'provider_rate_usd' => $rateUsd,
                                'markup_percent' => $defaultMarkup,
                                'fixed_price_vnd' => null,
                                'price_vnd' => $priceVnd,
                                'min' => $min,
                                'max' => $max,
                                'refill' => $refill,
                                'cancel' => $cancel,
                                'is_active' => false,
                                'provider_removed_at' => null,
                            ]);
                            $createdCount++;
                        }
                    }

                    $disabledCount = 0;
                    if ($seenExternalIds !== []) {
                        $disabledCount = Service::query()
                            ->where('provider_id', $provider->id)
                            ->where('service_type', Service::TYPE_API)
                            ->whereNotIn('external_service_id', $seenExternalIds)
                            ->where(function ($q) {
                                $q->where('is_active', true)
                                    ->orWhereNull('provider_removed_at');
                            })
                            ->update([
                                'is_active' => false,
                                'provider_removed_at' => now(),
                            ]);
                    }

                    $provider->update(['last_synced_at' => now()]);

                    $this->info(
                        "[{$provider->slug}] Synced: +{$createdCount} new (inactive), {$updatedCount} updated, {$disabledCount} disabled."
                    );
                });
            } catch (SmmApiException $e) {
                $hasFailures = true;
                Log::error("smm:sync-services failed for provider [{$provider->slug}]: {$e->getMessage()}");
                $this->error("[{$provider->slug}] Sync failed: {$e->getMessage()}");
            }
        }

        return $hasFailures ? self::FAILURE : self::SUCCESS;
    }

    private function syncProviderBalance(SmmApiService $client, Provider $provider): void
    {
        try {
            $balanceInfo = $client->balance();
            $provider->update([
                'balance' => (float) $balanceInfo['balance'],
                'currency' => (string) $balanceInfo['currency'],
            ]);
        } catch (SmmApiException $e) {
            Log::warning("Unable to refresh balance for provider [{$provider->slug}]: {$e->getMessage()}");
        }
    }
}
