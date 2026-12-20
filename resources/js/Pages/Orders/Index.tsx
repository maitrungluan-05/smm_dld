import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ExternalLink, RotateCcw, XCircle, Search } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useTranslations } from '@/i18n/translations';
import type { OrderItem, Paginated, SharedPageProps } from '@/types/smm';
import { formatDateTime, formatNumber, formatVnd, getStatusStyle } from '@/utils/format';

interface OrdersPageProps {
  orders: Paginated<OrderItem>;
  filters: {
    status: string;
    search: string;
  };
}

const STATUS_TABS = [
  'Tất cả',
  'Pending',
  'In progress',
  'Completed',
  'Partial',
  'Canceled',
  'Failed',
];

export default function OrdersIndex({ orders, filters }: OrdersPageProps) {
  const { locale } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);

  const [search, setSearch] = useState(filters.search || '');
  const activeStatus = filters.status || 'Tất cả';

  const applyFilter = (statusValue: string, searchValue: string) => {
    router.get(
      '/orders',
      {
        status: statusValue === 'Tất cả' ? '' : statusValue,
        search: searchValue.trim(),
      },
      { preserveState: true, replace: true }
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilter(activeStatus, search);
  };

  return (
    <AppShell>
      <Head title={t.orders.title} />

      <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {t.orders.title}
          </h1>
          <p className="mt-1 text-sm text-slate-400">{t.orders.subtitle}</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.orders.searchPlaceholder}
            className="w-full rounded-xl border border-white/10 bg-[#111113] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none"
          />
        </form>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-1.5">
        {STATUS_TABS.map((status) => {
          const active = activeStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => applyFilter(status, search)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white font-semibold'
                  : 'border-white/10 bg-[#111113] text-[#C8CDD6] hover:border-white/10 hover:text-white'
              }`}
            >
              {status === 'Tất cả' ? (locale === 'en' ? 'All' : 'Tất cả') : getStatusStyle(status, locale).label}
            </button>
          );
        })}
      </div>

      {orders.data.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#111113] p-8">
          <h2 className="text-base font-semibold text-white">{t.orders.emptyTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.orders.emptyDesc}</p>
          <Link
            href="/"
            className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {t.orders.goOrder}
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111113]">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-[#111113] text-xs font-medium text-slate-400">
              <tr>
                <th className="px-4 py-3">{t.orders.colId}</th>
                <th className="px-4 py-3">{t.orders.colService}</th>
                <th className="px-4 py-3 text-right">{t.orders.colQty}</th>
                <th className="px-4 py-3 text-right">{t.orders.colProgress}</th>
                <th className="px-4 py-3 text-right">{t.orders.colCharge}</th>
                <th className="px-4 py-3">{t.orders.colStatus}</th>
                <th className="px-4 py-3 text-right">{t.orders.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {orders.data.map((order) => {
                const badge = getStatusStyle(order.status, locale);
                const serviceTitle = locale === 'en' ? order.service_name_en : order.service_name_vi;

                return (
                  <tr key={order.id} className="hover:bg-blue-500/[0.05] transition-all duration-150">
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <div className="font-mono font-semibold text-white">#{order.id}</div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {formatDateTime(order.created_at)}
                      </div>
                      {order.order_type === 'manual' && (
                        <span className="mt-1 inline-block rounded-xl border border-emerald-500/30 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                          {t.desk.manualBadge}
                        </span>
                      )}
                    </td>

                    <td className="max-w-xs px-4 py-3 align-top">
                      <div className="font-medium text-white">{serviceTitle}</div>
                      {order.link.startsWith('http') ? (
                        <a
                          href={order.link}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex max-w-full items-center gap-1 text-xs text-slate-400 hover:text-[#C8CDD6] underline-offset-4 hover:underline"
                        >
                          <span className="truncate">{order.link}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      ) : (
                        <div className="mt-1 font-mono text-xs text-slate-400 break-all">
                          {order.link}
                        </div>
                      )}
                      {order.customer_note && (
                        <div className="mt-1 text-xs text-slate-400">{order.customer_note}</div>
                      )}
                      {order.admin_note && (
                        <div className="mt-1 rounded-xl border border-white/10 bg-[#111113] px-2 py-1 text-xs text-emerald-300">
                          {t.orders.manualNotePrefix} {order.admin_note}
                        </div>
                      )}
                      {order.last_error && (
                        <div className="mt-1 text-xs text-rose-400">{order.last_error}</div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right align-top font-mono tabular-nums text-white">
                      {formatNumber(order.quantity)}
                      {order.runs ? (
                        <div className="text-[11px] text-slate-400">{order.runs}x</div>
                      ) : null}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right align-top font-mono text-xs tabular-nums text-slate-400">
                      {order.order_type === 'manual' ? (
                        <span>—</span>
                      ) : (
                        <>
                          <div>Start: {formatNumber(order.start_count)}</div>
                          <div>Remains: {formatNumber(order.remains)}</div>
                        </>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right align-top font-mono tabular-nums">
                      <div className="font-semibold text-white">
                        {formatVnd(order.total_charge_vnd)}
                      </div>
                      {order.refunded_vnd > 0 && (
                        <div className="text-xs text-emerald-400">
                          +{formatVnd(order.refunded_vnd)}
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <span
                        className={`inline-flex items-center rounded-xl border px-2 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      {order.refill_status && (
                        <div className="mt-1 text-[11px] text-emerald-400">
                          Refill: {order.refill_status}
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        {order.can_refill && (
                          <button
                            type="button"
                            onClick={() =>
                              router.post(`/orders/${order.id}/refill`, {}, { preserveScroll: true })
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs font-medium text-[#C8CDD6] hover:border-blue-400"
                          >
                            <RotateCcw className="h-3 w-3" />
                            {t.desk.refill}
                          </button>
                        )}
                        {order.can_cancel && (
                          <button
                            type="button"
                            onClick={() =>
                              router.post(`/orders/${order.id}/cancel`, {}, { preserveScroll: true })
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-400/10"
                          >
                            <XCircle className="h-3 w-3" />
                            {t.desk.cancel}
                          </button>
                        )}
                        {!order.can_refill && !order.can_cancel && (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {orders.last_page > 1 && (
        <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
          <span>
            {orders.current_page} / {orders.last_page} ({orders.total})
          </span>
          <div className="flex items-center gap-1">
            {orders.links.map((link, idx) => (
              <button
                key={idx}
                type="button"
                disabled={!link.url}
                onClick={() => link.url && router.visit(link.url, { preserveState: true })}
                className={`rounded-xl border px-2.5 py-1 ${
                  link.active
                    ? 'border-blue-600 bg-blue-600 text-white font-semibold'
                    : 'border-white/10 bg-[#111113] text-[#C8CDD6] disabled:opacity-40'
                }`}
                dangerouslySetInnerHTML={{ __html: link.label }}
              />
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
