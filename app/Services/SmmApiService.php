<?php

namespace App\Services;

use App\Exceptions\SmmApiException;
use App\Models\Provider;
use GuzzleHttp\Exception\GuzzleException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;

class SmmApiService
{
    public const MAX_BATCH_SIZE = 100;

    public function __construct(private ?Provider $provider = null)
    {
    }

    public function forProvider(Provider $provider): self
    {
        $clone = clone $this;
        $clone->provider = $provider;

        return $clone;
    }

    /**
     * Fetch provider service catalog (action=services).
     *
     * @return array<int, array<string, mixed>>
     */
    public function services(): array
    {
        $response = $this->request(['action' => 'services']);

        if (!is_array($response) || !array_is_list($response)) {
            throw new SmmApiException('Provider services response is not a valid list.');
        }

        return $response;
    }

    /**
     * Fetch provider account balance (action=balance).
     *
     * @return array{balance: string|float|int, currency: string}
     */
    public function balance(): array
    {
        $response = $this->request(['action' => 'balance']);

        if (!isset($response['balance'])) {
            throw new SmmApiException('Provider balance response missing balance field.');
        }

        return [
            'balance' => $response['balance'],
            'currency' => (string) ($response['currency'] ?? $this->requireProvider()->currency ?? 'USD'),
        ];
    }

    /**
     * Dispatch a new order (action=add).
     *
     * @param  array<string, mixed>  $options
     * @return array<string, mixed>
     */
    public function addOrder(string|int $serviceId, string $link, int $quantity, array $options = []): array
    {
        $payload = array_filter([
            'action' => 'add',
            'service' => (string) $serviceId,
            'link' => $link,
            'quantity' => $quantity,
            'runs' => $options['runs'] ?? null,
            'interval' => $options['interval'] ?? null,
            'comments' => $options['comments'] ?? null,
            'usernames' => $options['usernames'] ?? null,
            'hashtags' => $options['hashtags'] ?? null,
            'username' => $options['username'] ?? null,
        ], static fn ($value) => $value !== null && $value !== '');

        $response = $this->request($payload);

        if (empty($response['order'])) {
            throw new SmmApiException('Provider addOrder response missing order ID.');
        }

        return $response;
    }

    /**
     * Query status for a single external order (action=status).
     *
     * @return array<string, mixed>
     */
    public function status(string|int $orderId): array
    {
        return $this->request([
            'action' => 'status',
            'order' => (string) $orderId,
        ]);
    }

    /**
     * Query status for multiple external orders in chunks of max 100 IDs.
     * Preserves per-item {"error": "..."} payloads without crashing the batch.
     *
     * @param  array<int, string|int>  $orderIds
     * @return array<string, array<string, mixed>>
     */
    public function multiStatus(array $orderIds): array
    {
        $normalized = $this->normalizeIds($orderIds);
        if ($normalized === []) {
            return [];
        }

        $results = [];

        foreach (array_chunk($normalized, self::MAX_BATCH_SIZE) as $chunk) {
            try {
                $response = $this->requestRaw([
                    'action' => 'status',
                    'orders' => implode(',', $chunk),
                ]);

                if (isset($response['error']) && is_string($response['error']) && count($chunk) === 1) {
                    $results[(string) $chunk[0]] = ['error' => $response['error']];
                    continue;
                }

                if (isset($response['error']) && is_string($response['error'])) {
                    foreach ($chunk as $id) {
                        $results[(string) $id] = ['error' => $response['error']];
                    }
                    continue;
                }

                foreach ($chunk as $id) {
                    $key = (string) $id;
                    if (isset($response[$key]) && is_array($response[$key])) {
                        $results[$key] = $response[$key];
                    } elseif (isset($response['status']) && count($chunk) === 1) {
                        $results[$key] = $response;
                    } else {
                        $results[$key] = ['error' => 'Order ID missing from provider multi-status response.'];
                    }
                }
            } catch (SmmApiException $e) {
                foreach ($chunk as $id) {
                    $results[(string) $id] = ['error' => $e->getMessage()];
                }
            }
        }

        return $results;
    }

    /**
     * Trigger refill for a single order (action=refill).
     *
     * @return array<string, mixed>
     */
    public function refill(string|int $orderId): array
    {
        return $this->request([
            'action' => 'refill',
            'order' => (string) $orderId,
        ]);
    }

    /**
     * Trigger refill for multiple orders (max 100 per request).
     *
     * @param  array<int, string|int>  $orderIds
     * @return array<int|string, mixed>
     */
    public function multiRefill(array $orderIds): array
    {
        return $this->batchedIdAction('refill', 'orders', $orderIds);
    }

    /**
     * Check refill status (action=refill_status), supporting single ID or array of up to 100 IDs.
     *
     * @param  string|int|array<int, string|int>  $refillIds
     * @return array<int|string, mixed>
     */
    public function refillStatus(string|int|array $refillIds): array
    {
        if (is_array($refillIds)) {
            return $this->batchedIdAction('refill_status', 'refills', $refillIds);
        }

        return $this->request([
            'action' => 'refill_status',
            'refill' => (string) $refillIds,
        ]);
    }

    /**
     * Cancel single order or batch of orders (action=cancel, max 100 per request).
     *
     * @param  string|int|array<int, string|int>  $orderIds
     * @return array<int|string, mixed>
     */
    public function cancel(string|int|array $orderIds): array
    {
        if (is_array($orderIds)) {
            return $this->batchedIdAction('cancel', 'orders', $orderIds);
        }

        return $this->request([
            'action' => 'cancel',
            'order' => (string) $orderIds,
        ]);
    }

    /**
     * Execute a batched ID action in chunks of max 100 IDs.
     *
     * @param  array<int, string|int>  $ids
     * @return array<int|string, mixed>
     */
    private function batchedIdAction(string $action, string $paramKey, array $ids): array
    {
        $normalized = $this->normalizeIds($ids);
        if ($normalized === []) {
            return [];
        }

        $merged = [];

        foreach (array_chunk($normalized, self::MAX_BATCH_SIZE) as $chunk) {
            $response = $this->requestRaw([
                'action' => $action,
                $paramKey => implode(',', $chunk),
            ]);

            if (array_is_list($response)) {
                foreach ($response as $item) {
                    if (is_array($item) && isset($item['order'])) {
                        $merged[(string) $item['order']] = $item;
                    } elseif (is_array($item) && isset($item['refill'])) {
                        $merged[(string) $item['refill']] = $item;
                    } else {
                        $merged[] = $item;
                    }
                }
            } else {
                foreach ($response as $key => $value) {
                    $merged[(string) $key] = $value;
                }
            }
        }

        return $merged;
    }

    /**
     * Execute a form POST request and throw if provider returned a top-level error.
     *
     * @param  array<string, mixed>  $params
     * @return array<int|string, mixed>
     */
    private function request(array $params): array
    {
        $data = $this->requestRaw($params);

        if (isset($data['error'])) {
            $message = is_string($data['error']) ? $data['error'] : json_encode($data['error']);
            throw new SmmApiException("SMM provider error ({$params['action']}): {$message}");
        }

        return $data;
    }

    /**
     * Execute an SSL-verified form POST request to the provider endpoint.
     *
     * @param  array<string, mixed>  $params
     * @return array<int|string, mixed>
     */
    private function requestRaw(array $params): array
    {
        $provider = $this->requireProvider();

        try {
            $response = Http::asForm()
                ->acceptJson()
                ->timeout(30)
                ->retry(2, 300, static function ($exception) {
                    return $exception instanceof ConnectionException;
                })
                ->post($provider->api_url, array_merge([
                    'key' => $provider->api_key,
                ], $params));

            $response->throw();
        } catch (ConnectionException|RequestException|GuzzleException $e) {
            throw new SmmApiException(
                "HTTP request to provider [{$provider->slug}] failed: {$e->getMessage()}",
                (int) $e->getCode(),
                $e
            );
        }

        $json = $response->json();

        if (!is_array($json)) {
            throw new SmmApiException("Provider [{$provider->slug}] returned invalid JSON response.");
        }

        return $json;
    }

    private function requireProvider(): Provider
    {
        if (!$this->provider) {
            throw new InvalidArgumentException('Provider instance is required on SmmApiService.');
        }

        return $this->provider;
    }

    /**
     * @param  array<int, string|int>  $ids
     * @return array<int, string>
     */
    private function normalizeIds(array $ids): array
    {
        $clean = array_values(array_unique(array_filter(
            array_map(static fn ($id) => trim((string) $id), $ids),
            static fn ($id) => $id !== ''
        )));

        return $clean;
    }
}
