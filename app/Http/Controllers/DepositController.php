<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class DepositController extends Controller
{
    public function index(Request $request): JsonResponse|InertiaResponse
    {
        $user = $request->user();

        $deposits = Transaction::query()
            ->where('user_id', $user->id)
            ->where('type', Transaction::TYPE_DEPOSIT)
            ->latest('id')
            ->limit(25)
            ->get()
            ->map(fn (Transaction $tx) => [
                'id' => $tx->id,
                'reference_code' => $tx->reference_code,
                'amount_vnd' => (float) $tx->amount_vnd,
                'status' => $tx->status,
                'note' => $tx->note,
                'qr_url' => $this->buildVietQrUrl((float) $tx->amount_vnd, (string) $tx->reference_code),
                'created_at' => $tx->created_at?->toIso8601String(),
                'approved_at' => $tx->approved_at?->toIso8601String(),
            ]);

        $payload = [
            'deposits' => $deposits,
        ];

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json($payload);
        }

        return Inertia::render('Deposit/Index', $payload);
    }

    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'amount_vnd' => ['required', 'numeric', 'min:10000', 'max:100000000'],
        ], [
            'amount_vnd.min' => 'Số tiền nạp tối thiểu là 10.000đ.',
            'amount_vnd.max' => 'Số tiền nạp tối đa mỗi lần là 100.000.000đ.',
        ]);

        $amount = round((float) $validated['amount_vnd'], 0);
        $user = $request->user();
        $referenceCode = 'DLD' . $user->id . strtoupper(Str::random(6));

        $tx = Transaction::create([
            'user_id' => $user->id,
            'type' => Transaction::TYPE_DEPOSIT,
            'status' => Transaction::STATUS_PENDING,
            'amount_vnd' => $amount,
            'reference_code' => $referenceCode,
            'bank_meta' => [
                'bank_id' => config('smm.vietqr.bank_id'),
                'account_no' => config('smm.vietqr.account_no'),
                'account_name' => config('smm.vietqr.account_name'),
            ],
            'note' => 'Yêu cầu nạp VietQR chờ quản trị viên duyệt',
        ]);

        $qrUrl = $this->buildVietQrUrl($amount, $referenceCode);

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'message' => 'Đã tạo mã nạp VietQR. Vui lòng chuyển khoản đúng nội dung để được duyệt.',
                'deposit' => [
                    'id' => $tx->id,
                    'reference_code' => $tx->reference_code,
                    'amount_vnd' => (float) $tx->amount_vnd,
                    'status' => $tx->status,
                    'qr_url' => $qrUrl,
                ],
            ], 201);
        }

        return back()->with('success', "Đã tạo lệnh nạp {$referenceCode}. Vui lòng quét VietQR và chờ duyệt.");
    }

    private function buildVietQrUrl(float $amountVnd, string $referenceCode): ?string
    {
        $bankId = trim((string) config('smm.vietqr.bank_id'));
        $accountNo = trim((string) config('smm.vietqr.account_no'));
        $accountName = trim((string) config('smm.vietqr.account_name'));
        $template = trim((string) config('smm.vietqr.template', 'compact2'));

        if ($bankId === '' || $accountNo === '') {
            return null;
        }

        $query = http_build_query(array_filter([
            'amount' => (int) round($amountVnd),
            'addInfo' => $referenceCode,
            'accountName' => $accountName !== '' ? $accountName : null,
        ], static fn ($v) => $v !== null));

        return "https://img.vietqr.io/image/{$bankId}-{$accountNo}-{$template}.png?{$query}";
    }
}
