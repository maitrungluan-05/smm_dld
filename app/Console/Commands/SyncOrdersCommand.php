<?php

namespace App\Console\Commands;

use App\Models\Order;
use App\Models\Provider;
use App\Models\Transaction;
use App\Models\User;
use App\Services\SmmApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SyncOrdersCommand extends Command
{
    protected $signature = 'smm:sync-orders {--provider= : Sync orders for a single provider by slug or ID}';

    protected $description = 'Sync active SMM order statuses in batches of 100 and atomically refund Canceled or Partial orders.';

    public function handle(SmmApiService $smmApi): int
    {
        $ordersQuery = Order::query()
            ->where('order_type', Order::ORDER_TYPE_API)
            ->whereIn('status', Order::ACTIVE_SYNC_STATUSES)
            ->whereNotNull('external_order_id');

        if ($filter = $this->option('provider')) {
            $providerIds = Provider::query()
                ->where('slug', $filter)
                ->when(is_numeric($filter), fn ($q) => $q->orWhere('id', (int) $filter))
                ->pluck('id');

            $ordersQuery->whereIn('provider_id', $providerIds);
        }

        $ordersByProvider = $ordersQuery->get()->groupBy('provider_id');

        if ($ordersByProvider->isEmpty()) {
            $this->info('No active orders pending status sync.');

            return self::SUCCESS;
        }

        foreach ($ordersByProvider as $providerId => $orders) {
            $provider = Provider::find($providerId);
            if (!$provider) {
                continue;
            }

            $externalIds = $orders
                ->pluck('external_order_id')
                ->filter()
                ->map(static fn ($id) => (string) $id)
                ->values()
                ->all();

            if ($externalIds === []) {
                continue;
            }

            $statuses = $smmApi->forProvider($provider)->multiStatus($externalIds);

            $updated = 0;
            $refunded = 0;
            $errored = 0;

            foreach ($orders as $order) {
                $extId = (string) $order->external_order_id;
                $payload = $statuses[$extId] ?? ['error' => 'Missing order status in provider batch response.'];

                if (isset($payload['error'])) {
                    $errorMessage = is_string($payload['error'])
                        ? $payload['error']
                        : json_encode($payload['error']);

                    $order->update([
                        'last_error' => $errorMessage,
                        'last_synced_at' => now(),
                    ]);

                    Log::warning("smm:sync-orders item error for order #{$order->id} (ext {$extId}): {$errorMessage}");
                    $errored++;
                    continue;
                }

                $didRefund = false;

                DB::transaction(function () use ($order, $payload, &$didRefund) {
                    /** @var Order|null $lockedOrder */
                    $lockedOrder = Order::query()->whereKey($order->id)->lockForUpdate()->first();
                    if (!$lockedOrder) {
                        return;
                    }

                    $normalizedStatus = $this->normalizeStatus((string) ($payload['status'] ?? $lockedOrder->status));

                    $lockedOrder->status = $normalizedStatus;
                    if (isset($payload['start_count']) && is_numeric($payload['start_count'])) {
                        $lockedOrder->start_count = max(0, (int) $payload['start_count']);
                    }
                    if (isset($payload['remains']) && is_numeric($payload['remains'])) {
                        $lockedOrder->remains = max(0, (int) $payload['remains']);
                    }
                    if (isset($payload['charge']) && is_numeric($payload['charge'])) {
                        $lockedOrder->provider_charge = (float) $payload['charge'];
                    }
                    if (!empty($payload['currency'])) {
                        $lockedOrder->provider_currency = (string) $payload['currency'];
                    }
                    $lockedOrder->last_error = null;
                    $lockedOrder->last_synced_at = now();

                    if (
                        in_array($normalizedStatus, [Order::STATUS_CANCELED, Order::STATUS_PARTIAL], true)
                        && $lockedOrder->refunded_at === null
                    ) {
                        $refundAmount = $this->computeRefundAmount($lockedOrder, $normalizedStatus);

                        if ($refundAmount > 0) {
                            /** @var User|null $lockedUser */
                            $lockedUser = User::query()->whereKey($lockedOrder->user_id)->lockForUpdate()->first();

                            if ($lockedUser) {
                                $before = (float) $lockedUser->balance_vnd;
                                $after = round($before + $refundAmount, 2);

                                $lockedUser->balance_vnd = $after;
                                $lockedUser->save();

                                $lockedOrder->refunded_vnd = $refundAmount;
                                $lockedOrder->refunded_at = now();

                                Transaction::create([
                                    'user_id' => $lockedUser->id,
                                    'order_id' => $lockedOrder->id,
                                    'type' => Transaction::TYPE_ORDER_REFUND,
                                    'status' => Transaction::STATUS_COMPLETED,
                                    'amount_vnd' => $refundAmount,
                                    'balance_before_vnd' => $before,
                                    'balance_after_vnd' => $after,
                                    'note' => "Hoàn tiền đơn #{$lockedOrder->id} ({$normalizedStatus})",
                                ]);

                                $didRefund = true;
                            }
                        } else {
                            $lockedOrder->refunded_at = now();
                        }
                    }

                    $lockedOrder->save();
                });

                $updated++;
                if ($didRefund) {
                    $refunded++;
                }
            }

            $this->info("[{$provider->slug}] Orders synced: {$updated} updated, {$refunded} refunded, {$errored} item errors.");
        }

        return self::SUCCESS;
    }

    private function normalizeStatus(string $rawStatus): string
    {
        return match (mb_strtolower(trim($rawStatus))) {
            'pending' => Order::STATUS_PENDING,
            'processing' => Order::STATUS_PROCESSING,
            'in progress', 'in_progress' => Order::STATUS_IN_PROGRESS,
            'completed', 'complete' => Order::STATUS_COMPLETED,
            'partial' => Order::STATUS_PARTIAL,
            'canceled', 'cancelled' => Order::STATUS_CANCELED,
            'fail', 'failed', 'error' => Order::STATUS_FAILED,
            default => trim($rawStatus) !== '' ? trim($rawStatus) : Order::STATUS_PENDING,
        };
    }

    private function computeRefundAmount(Order $order, string $status): float
    {
        $totalCharge = (float) $order->total_charge_vnd;
        $alreadyRefunded = (float) $order->refunded_vnd;
        $refundableCap = max(0.0, round($totalCharge - $alreadyRefunded, 2));

        if ($refundableCap <= 0) {
            return 0.0;
        }

        if ($status === Order::STATUS_CANCELED) {
            return $refundableCap;
        }

        if ($status === Order::STATUS_PARTIAL && $order->quantity > 0) {
            $remains = min($order->quantity, max(0, (int) ($order->remains ?? 0)));
            if ($remains <= 0) {
                return 0.0;
            }

            $proportional = round($totalCharge * ($remains / $order->quantity), 2);

            return min($refundableCap, $proportional);
        }

        return 0.0;
    }
}
