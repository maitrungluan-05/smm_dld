<?php

return [
    'default_usd_to_vnd_rate' => (float) env('SMM_DEFAULT_USD_VND_RATE', 26000),
    'default_markup_percent' => (float) env('SMM_DEFAULT_MARKUP_PERCENT', 25),
    'vietqr' => [
        'bank_id' => env('VIETQR_BANK_ID', ''),
        'account_no' => env('VIETQR_ACCOUNT_NO', ''),
        'account_name' => env('VIETQR_ACCOUNT_NAME', ''),
        'template' => env('VIETQR_TEMPLATE', 'compact2'),
    ],
    'default_provider' => [
        'name' => env('SMM_PROVIDER_NAME', 'SMMCloud UK'),
        'slug' => env('SMM_PROVIDER_SLUG', 'smmcloud'),
        'api_url' => env('SMM_PROVIDER_API_URL', 'https://smmcloud.uk/api/v2'),
        'api_key' => env('SMM_PROVIDER_API_KEY', ''),
    ],
];
