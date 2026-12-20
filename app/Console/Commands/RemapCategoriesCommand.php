<?php

namespace App\Console\Commands;

use App\Models\Service;
use App\Services\CategoryMapper;
use Illuminate\Console\Command;

class RemapCategoriesCommand extends Command
{
    protected $signature = 'smm:remap-categories';

    protected $description = 'Seed 2-level parent/sub categories and accurately remap existing API services (fixing wrong TikTok mappings such as Discord).';

    public function handle(CategoryMapper $mapper): int
    {
        $mapper->seedDefaults();

        $updated = 0;

        Service::query()
            ->where('service_type', Service::TYPE_API)
            ->orderBy('id')
            ->chunkById(250, function ($services) use ($mapper, &$updated) {
                foreach ($services as $service) {
                    $resolved = $mapper->resolveForService(
                        (string) ($service->category ?? ''),
                        (string) $service->raw_name
                    );

                    $service->update([
                        'category_id' => $resolved['sub']->id,
                        'platform' => $resolved['parent']->name_en,
                    ]);
                    $updated++;
                }
            });

        $this->info("Remapped {$updated} API services into 2-level categories.");

        return self::SUCCESS;
    }
}

