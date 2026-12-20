import { CustomerBanner } from '@/components/shared/CustomerBanner';
import { DataTable } from '@/components/shared/DataTable';
import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Landmark, QrCode, RefreshCw } from 'lucide-react';
import { CopyButton } from '@/components/shared/CopyButton';
import { ListState, Skeleton } from '@/components/shared/RequestState';
import CustomerLayout from '@/Layouts/CustomerLayout';
import { FadeIn, PressButton } from '@/components/Motion';
import { StatusBadge } from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import { useTranslations } from '@/i18n/translations';
import type { DepositItem, SharedPageProps } from '@/types/smm';
import { formatDateTime, formatVnd } from '@/utils/format';

interface DepositPageProps {
  deposits: DepositItem[];
}

const PRESET_AMOUNTS = [50000, 100000, 200000, 500000, 1000000];

function TransferQr({ url, code, vi }: { url: string | null; code: string; vi: boolean }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const allowed = url?.startsWith('https://img.vietqr.io/image/');
  if (!allowed || state === 'error') {
    return (
      <div
        role="status"
        className="grid justify-items-center gap-3 rounded-xl border border-line p-6 text-center text-sm"
      >
        <QrCode size={32} aria-hidden />
        {vi
          ? 'Không hiển thị được QR. Bạn có thể chuyển khoản theo thông tin bên dưới.'
          : 'QR unavailable. Use the transfer details below.'}
        {allowed && (
          <PressButton
            className="text-accent-text"
            onClick={() => {
              setAttempt((n) => n + 1);
              setState('loading');
            }}
          >
            {vi ? 'Thử lại' : 'Retry'}
          </PressButton>
        )}
      </div>
    );
  }
  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      {state === 'loading' && (
        <div className="absolute inset-0">
          <Skeleton />
        </div>
      )}
      <img
        key={attempt}
        src={url ?? undefined}
        alt={'VietQR ' + code}
        referrerPolicy="no-referrer"
        className="mx-auto min-h-48 w-full rounded-lg object-contain"
        onLoad={() => setState('ready')}
        onError={() => setState('error')}
      />
    </div>
  );
}

export default function DepositIndex({ deposits }: DepositPageProps) {
  const { vietqrConfig, locale } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);
  const vi = locale === 'vi';
  const [refreshing, setRefreshing] = useState(false);

  const form = useForm({
    amount_vnd: 100000,
  });

  const latestPending = deposits?.find((d) => d.status === 'pending') ?? null;

  function refresh() {
    router.reload({
      only: ['deposits', 'auth', 'vietqrConfig'],
      onStart: () => setRefreshing(true),
      onFinish: () => setRefreshing(false),
    });
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/deposit', {
      preserveScroll: true,
    });
  };

  return (
    <CustomerLayout>
      <Head title={t.deposit.title} />

      <CustomerBanner title={t.deposit.title}>{t.deposit.subtitle}</CustomerBanner>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="min-w-0 lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-line bg-surface p-5">
            <h2 className="text-base font-semibold text-ink">{t.deposit.createTitle}</h2>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <span className="block text-[13px] font-medium text-muted">{t.deposit.quickAmount}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRESET_AMOUNTS.map((amount) => {
                    const active = Number(form.data.amount_vnd) === amount;
                    return (
                      <PressButton
                        lift
                        key={amount}
                        aria-pressed={active}
                        type="button"
                        onClick={() => form.setData('amount_vnd', amount)}
                        className={`min-h-11 rounded-xl border px-3 py-1.5 text-[13px] font-medium tabular-nums transition-all duration-150 ${
                          active
                            ? 'border-accent bg-accent text-on-accent font-semibold'
                            : 'border-line bg-surface text-muted hover:border-accent'
                        }`}
                      >
                        {formatVnd(amount)}
                      </PressButton>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="deposit-amount" className="block text-[13px] font-medium text-muted">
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
                  className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 tabular-nums text-base font-semibold tabular-nums text-ink focus:border-accent"
                />
                {form.errors.amount_vnd && (
                  <p className="mt-1 text-[13px] text-danger">{form.errors.amount_vnd}</p>
                )}
              </div>

              <PressButton
                type="submit"
                disabled={form.processing}
                className="primary w-full disabled:opacity-50"
              >
                {form.processing ? t.deposit.submitting : t.deposit.submit}
              </PressButton>
            </form>
          </div>
        </section>

        <section className="min-w-0 lg:col-span-7">
          <FadeIn className="space-y-5">
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2>{t.deposit.bankTitle}</h2>
                <PressButton
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-accent-text"
                  disabled={refreshing || form.processing}
                  onClick={refresh}
                >
                  <RefreshCw size={16} />
                  {vi ? 'Cập nhật' : 'Refresh'}
                </PressButton>
              </div>
              {latestPending && (
                <div className="mb-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-2xl tabular-nums">{formatVnd(latestPending.amount_vnd)}</strong>
                    <StatusBadge status={latestPending.status} locale={locale} />
                  </div>
                  <TransferQr
                    key={latestPending.qr_url ?? latestPending.id}
                    url={latestPending.qr_url}
                    code={latestPending.reference_code}
                    vi={vi}
                  />
                </div>
              )}
              {vietqrConfig.configured ? (
                <dl className="space-y-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="flex items-center gap-2 text-muted">
                      <Landmark size={18} />
                      {t.deposit.bankName}
                    </dt>
                    <dd className="font-semibold">{vietqrConfig.bank_id}</dd>
                  </div>
                  {vietqrConfig.account_name && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-muted">{t.deposit.accountName}</dt>
                      <dd className="font-semibold">{vietqrConfig.account_name}</dd>
                    </div>
                  )}
                  <div className="border-t border-line pt-3">
                    <dt className="text-muted">{t.deposit.accountNo}</dt>
                    <dd className="flex flex-wrap items-center justify-between gap-2">
                      <b className="select-all text-lg tabular-nums">{vietqrConfig.account_no}</b>
                      <CopyButton vi={vi} text={vietqrConfig.account_no} label={t.deposit.accountNo} />
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-warning">
                  {vi ? 'Ngân hàng chưa được cấu hình.' : 'Bank details are unavailable.'}
                </p>
              )}
              {latestPending && (
                <div className="mt-4 rounded-xl border border-accent bg-accent-soft p-3">
                  <p className="text-sm font-medium">{t.deposit.transferMemo}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <strong className="select-all tracking-wide">{latestPending.reference_code}</strong>
                    <CopyButton vi={vi} text={latestPending.reference_code} label={t.deposit.transferMemo} />
                  </div>
                </div>
              )}
            </div>
            <ListState loading={refreshing || form.processing} failed={!Array.isArray(deposits)}>
              <div className="history-frame overflow-x-auto rounded-xl border border-line bg-surface">
                <div className="border-b border-line bg-surface px-4 py-3 text-sm font-semibold text-ink">
                  {t.deposit.historyTitle}
                </div>
                {!deposits?.length ? (
                  <EmptyState title={t.deposit.emptyHistory} description={t.deposit.createTitle}>
                    <a className="primary" href="#deposit-amount">
                      {t.deposit.quickAmount}
                    </a>
                  </EmptyState>
                ) : (
                  <DataTable className="deposit-history min-w-full divide-y divide-line text-left text-sm">
                    <thead className="bg-surface text-[13px] text-muted">
                      <tr>
                        <th className="px-4 py-2.5">{locale === 'vi' ? 'Mã' : 'Code'}</th>
                        <th className="px-4 py-2.5 text-right">VND</th>
                        <th className="px-4 py-2.5">{t.orders.colStatus}</th>
                        <th className="px-4 py-2.5 text-right">{locale === 'vi' ? 'Thời gian' : 'Time'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {deposits.map((dep) => {
                        return (
                          <tr key={dep.id}>
                            <td className="px-4 py-2.5 tabular-nums text-[13px] font-medium text-ink">
                              {dep.reference_code}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-ink">
                              {formatVnd(dep.amount_vnd)}
                            </td>
                            <td className="px-4 py-2.5">
                              <StatusBadge status={dep.status} locale={locale} />
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-[13px] text-muted">
                              {formatDateTime(dep.created_at)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </DataTable>
                )}
              </div>
            </ListState>
          </FadeIn>
        </section>
      </div>
    </CustomerLayout>
  );
}
