import React, { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Copy, Check, QrCode, Landmark } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useTranslations } from '@/i18n/translations';
import type { DepositItem, SharedPageProps } from '@/types/smm';
import { formatDateTime, formatVnd, getStatusStyle } from '@/utils/format';

interface DepositPageProps {
  deposits: DepositItem[];
}

const PRESET_AMOUNTS = [50000, 100000, 200000, 500000, 1000000];

export default function DepositIndex({ deposits }: DepositPageProps) {
  const { vietqrConfig, locale } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const form = useForm({
    amount_vnd: 100000,
  });

  const latestPending = deposits.find((d) => d.status === 'pending') ?? deposits[0] ?? null;

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(text);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/deposit', {
      preserveScroll: true,
    });
  };

  return (
    <AppShell>
      <Head title={t.deposit.title} />

      <div className="mb-6 border-b border-white/10 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {t.deposit.title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">{t.deposit.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-white/10 bg-[#111113] p-5">
            <h2 className="text-base font-semibold text-white">{t.deposit.createTitle}</h2>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <span className="block text-xs font-medium text-slate-400">
                  {t.deposit.quickAmount}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRESET_AMOUNTS.map((amount) => {
                    const active = Number(form.data.amount_vnd) === amount;
                    return (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => form.setData('amount_vnd', amount)}
                        className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-medium tabular-nums transition-all duration-150 ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white font-semibold'
                            : 'border-white/10 bg-[#111113] text-[#C8CDD6] hover:border-white/10'
                        }`}
                      >
                        {formatVnd(amount)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="deposit-amount" className="block text-xs font-medium text-[#C8CDD6]">
                  {t.deposit.amountLabel}
                </label>
                <input
                  id="deposit-amount"
                  type="number"
                  min={10000}
                  max={100000000}
                  step={1000}
                  required
                  value={form.data.amount_vnd}
                  onChange={(e) => form.setData('amount_vnd', Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2 font-mono text-base font-semibold tabular-nums text-white focus:border-blue-400 focus:outline-none"
                />
                {form.errors.amount_vnd && (
                  <p className="mt-1 text-xs text-rose-400">{form.errors.amount_vnd}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={form.processing}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {form.processing ? t.deposit.submitting : t.deposit.submit}
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111113] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Landmark className="h-4 w-4 text-emerald-400" />
              <span>{t.deposit.bankTitle}</span>
            </div>

            {vietqrConfig.configured ? (
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">{t.deposit.bankName}</dt>
                  <dd className="font-mono font-medium text-white">{vietqrConfig.bank_id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">{t.deposit.accountNo}</dt>
                  <dd className="flex items-center gap-2 font-mono font-medium text-emerald-400">
                    <span>{vietqrConfig.account_no}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(vietqrConfig.account_no)}
                      className="text-slate-400 hover:text-white"
                      aria-label={t.deposit.copy}
                    >
                      {copiedCode === vietqrConfig.account_no ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </dd>
                </div>
                {vietqrConfig.account_name && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-400">{t.deposit.accountName}</dt>
                    <dd className="font-medium text-white">{vietqrConfig.account_name}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-2 text-xs text-amber-300">
                Chưa cấu hình <code className="font-mono">VIETQR_BANK_ID</code> và{' '}
                <code className="font-mono">VIETQR_ACCOUNT_NO</code> trong <code className="font-mono">.env</code>.
              </p>
            )}
          </div>
        </section>

        <section className="lg:col-span-7 space-y-5">
          {latestPending && (
            <div className="rounded-xl border border-white/10 bg-[#111113] p-5">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-52 w-52 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111113] p-2">
                  {latestPending.qr_url ? (
                    <img
                      src={latestPending.qr_url}
                      alt={`VietQR ${latestPending.reference_code}`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center text-xs text-slate-400 p-3">
                      <QrCode className="h-8 w-8 mb-2 text-slate-400" />
                      <span>VIETQR_BANK_ID (.env)</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#C8CDD6]">{t.deposit.latestTitle}</span>
                    <span
                      className={`rounded-xl border px-2 py-0.5 text-xs font-medium ${
                        getStatusStyle(latestPending.status, locale).className
                      }`}
                    >
                      {getStatusStyle(latestPending.status, locale).label}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs text-slate-400">{t.deposit.transferAmount}</div>
                    <div className="font-mono text-2xl font-semibold tabular-nums text-emerald-400">
                      {formatVnd(latestPending.amount_vnd)}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-400">{t.deposit.transferMemo}</div>
                    <div className="mt-1 flex items-center justify-between rounded-xl border border-white/10 bg-[#111113] px-3 py-2">
                      <span className="font-mono text-sm font-semibold tracking-wide text-white">
                        {latestPending.reference_code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(latestPending.reference_code)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline"
                      >
                        {copiedCode === latestPending.reference_code ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            {t.deposit.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            {t.deposit.copy}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111113]">
            <div className="border-b border-white/10 bg-[#111113] px-4 py-3 text-sm font-semibold text-white">
              {t.deposit.historyTitle}
            </div>
            {deposits.length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-400">{t.deposit.emptyHistory}</p>
            ) : (
              <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                <thead className="bg-[#111113] text-xs text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Code</th>
                    <th className="px-4 py-2.5 text-right">VND</th>
                    <th className="px-4 py-2.5">{t.orders.colStatus}</th>
                    <th className="px-4 py-2.5 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {deposits.map((dep) => {
                    const badge = getStatusStyle(dep.status, locale);
                    return (
                      <tr key={dep.id}>
                        <td className="px-4 py-2.5 font-mono text-xs font-medium text-white">
                          {dep.reference_code}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-400">
                          {formatVnd(dep.amount_vnd)}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex rounded-xl border px-2 py-0.5 text-xs font-medium ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-400">
                          {formatDateTime(dep.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
