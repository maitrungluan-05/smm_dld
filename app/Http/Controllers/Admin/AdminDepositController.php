<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminDepositController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = trim((string) $request->query('status', ''));

        $deposits = Transaction::query()
            ->where('type', Transaction::TYPE_DEPOSIT)
            ->with([
                'user:id,name,email,balance_vnd',
                'approver:id,name',
            ])
            ->when($status !== '' && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->latest('id')
            ->paginate(30)
            ->through(fn (Transaction $tx) => [
                'id' => $tx->id,
                'reference_code' => $tx->reference_code,
                'amount_vnd' => (float) $tx->amount_vnd,
                'status' => $tx->status,
                'note' => $tx->note,
                'user' => $tx->user ? [
                    'id' => $tx->user->id,
                    'name' => $tx->user->name,
                    'email' => $tx->user->email,
                    'balance_vnd' => (float) $tx->user->balance_vnd,
                ] : null,
                'approved_by_name' => $tx->approver?->name,
                'created_at' => $tx->created_at?->toIso8601String(),
                'approved_at' => $tx->approved_at?->toIso8601String(),
            ]);

        return response()->json([
            'deposits' => $deposits,
        ]);
    }

    public function approve(Request $request, Transaction $transaction): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $adminId = (int) $request->user()->id;

        DB::transaction(function () use ($transaction, $adminId, $validated) {
            /** @var Transaction $lockedTx */
            $lockedTx = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($lockedTx->type !== Transaction::TYPE_DEPOSIT) {
                throw ValidationException::withMessages([
                    'transaction' => 'Giao dịch này không phải lệnh nạp tiền.',
                ]);
            }

            if ($lockedTx->status !== Transaction::STATUS_PENDING) {
                throw ValidationException::withMessages([
                    'transaction' => 'Lệnh nạp này đã được xử lý trước đó.',
                ]);
            }

            /** @var User $lockedUser */
            $lockedUser = User::query()->whereKey($lockedTx->user_id)->lockForUpdate()->firstOrFail();

            $before = (float) $lockedUser->balance_vnd;
            $after = round($before + (float) $lockedTx->amount_vnd, 2);

            $lockedUser->balance_vnd = $after;
            $lockedUser->save();

            $lockedTx->update([
                'status' => Transaction::STATUS_APPROVED,
                'balance_before_vnd' => $before,
                'balance_after_vnd' => $after,
                'approved_by' => $adminId,
                'approved_at' => now(),
                'note' => $validated['note'] ?? 'Đã duyệt nạp VietQR',
            ]);
        });

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => "Đã duyệt lệnh nạp {$transaction->reference_code}.",
                'deposit' => $transaction->fresh(),
            ]);
        }

        return back()->with('success', "Đã duyệt lệnh nạp {$transaction->reference_code}.");
    }

    public function reject(Request $request, Transaction $transaction): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $adminId = (int) $request->user()->id;

        DB::transaction(function () use ($transaction, $adminId, $validated) {
            /** @var Transaction $lockedTx */
            $lockedTx = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($lockedTx->type !== Transaction::TYPE_DEPOSIT || $lockedTx->status !== Transaction::STATUS_PENDING) {
                throw ValidationException::withMessages([
                    'transaction' => 'Chỉ có thể từ chối lệnh nạp đang chờ duyệt.',
                ]);
            }

            $lockedTx->update([
                'status' => Transaction::STATUS_REJECTED,
                'approved_by' => $adminId,
                'approved_at' => now(),
                'note' => $validated['note'] ?? 'Từ chối lệnh nạp VietQR',
            ]);
        });

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => "Đã từ chối lệnh nạp {$transaction->reference_code}.",
                'deposit' => $transaction->fresh(),
            ]);
        }

        return back()->with('success', "Đã từ chối lệnh nạp {$transaction->reference_code}.");
    }
}
