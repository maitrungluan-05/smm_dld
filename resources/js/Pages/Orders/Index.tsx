import { ListState } from '@/components/shared/RequestState';
import { CustomerBanner } from '@/components/shared/CustomerBanner';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ExternalLink, RotateCcw, XCircle, Search } from 'lucide-react';
import CustomerLayout from '@/Layouts/CustomerLayout';
import EmptyState from '@/components/shared/EmptyState';
import { FadeIn, FilterTab, PressButton } from '@/components/Motion';
import { useTranslations } from '@/i18n/translations';
import type { OrderItem, Paginated, SharedPageProps } from '@/types/smm';
import { formatDateTime, formatNumber, formatVnd, getStatusStyle } from '@/utils/format';

const ManualTimeline = React.lazy(() =>
  import('@/components/shared/ManualTimeline').then((module) => ({ default: module.ManualTimeline })),
);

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
  'Processing',
  'In progress',
  'Completed',
  'Partial',
  'Canceled',
  'Failed',
];

export default function OrdersIndex({ orders, filters }: OrdersPageProps) {
  const { locale } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(filters.search || '');
  const filtered = Boolean(filters.search || (filters.status && filters.status !== 'Tất cả'));
  const activeStatus = filters.status || 'Tất cả';

  const applyFilter = (statusValue: string, searchValue: string) => {
    router.get(
      '/orders',
      {
        status: statusValue === 'Tất cả' ? '' : statusValue,
        search: searchValue.trim(),
      },
      {
        preserveState: true,
        replace: true,
        onStart: () => setLoading(true),
        onFinish: () => setLoading(false),
      },
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilter(activeStatus, search);
  };

  return (
    <CustomerLayout>
      <Head title={t.orders.title} />

      <CustomerBanner title={t.orders.title}>{t.orders.subtitle}</CustomerBanner>
      <div className="mb-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.orders.searchPlaceholder}
            aria-label={t.orders.searchPlaceholder}
          />
        </form>
      </div>

      <div
        role="group"
        aria-label={t.orders.colStatus}
        className="mb-5 flex snap-x gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1"
      >
        {STATUS_TABS.map((status) => {
          const active = activeStatus === status;
          return (
            <FilterTab
              key={status}
              group="order-status"
              slideBackground
              active={active}
              className="flex-1 whitespace-nowrap"
              onClick={() => applyFilter(status, search)}
            >
              {status === 'Tất cả'
                ? locale === 'en'
                  ? 'All'
                  : 'Tất cả'
                : status === 'Processing'
                  ? locale === 'vi'
                    ? 'Đang kiểm tra'
                    : 'Processing'
                  : getStatusStyle(status, locale).label}
            </FilterTab>
          );
        })}
      </div>

      <ListState loading={loading} failed={!Array.isArray(orders?.data)}>
        {!orders?.data?.length ? (
          <FadeIn>
            <EmptyState
              title={
                filtered
                  ? locale === 'vi'
                    ? 'Không tìm thấy đơn phù hợp'
                    : 'No matching orders'
                  : t.orders.emptyTitle
              }
              description={
                filtered
                  ? locale === 'vi'
                    ? 'Thử từ khóa khác hoặc bỏ bộ lọc trạng thái.'
                    : 'Try another keyword or clear the status filter.'
                  : t.orders.emptyDesc
              }
            >
              {filtered ? (
                <PressButton
                  className="primary"
                  onClick={() => {
                    setSearch('');
                    applyFilter('Tất cả', '');
                  }}
                >
                  {locale === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
                </PressButton>
              ) : (
                <Link href="/order" className="primary">
                  {t.orders.goOrder}
                </Link>
              )}
            </EmptyState>
          </FadeIn>
        ) : (
          <FadeIn className="history-frame overflow-x-auto rounded-xl border border-line bg-surface">
            <DataTable className="order-history min-w-full divide-y divide-line text-left text-[15px]">
              <thead className="bg-surface text-[13px] font-medium text-muted">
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
              <tbody className="divide-y divide-line">
                {orders.data.map((order) => {
                  const serviceTitle = locale === 'en' ? order.service_name_en : order.service_name_vi;

                  return (
                    <tr key={order.id} className="hover:bg-accent-soft transition-all duration-150">
                      <td className="whitespace-nowrap px-4 py-3 align-top">
                        <div className="font-semibold text-ink">#{order.id}</div>
                        <div className="text-[13px] text-muted">{formatDateTime(order.created_at)}</div>
                        {order.order_type === 'manual' && (
                          <span className="mt-1 inline-block rounded-xl border border-success-soft bg-success-soft px-1.5 py-0.5 text-[13px] font-medium text-success">
                            {t.desk.manualBadge}
                          </span>
                        )}
                      </td>

                      <td className="max-w-xs px-4 py-3 align-top">
                        <div className="font-medium text-ink">{serviceTitle}</div>
                        {order.link.startsWith('http') ? (
                          <a
                            href={order.link}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex max-w-full items-center gap-1 text-[13px] text-accent-text underline-offset-4 hover:underline"
                          >
                            <span className="truncate">{order.link}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <div className="mt-1 text-[13px] text-muted break-all">{order.link}</div>
                        )}
                        {order.customer_note && (
                          <div className="mt-1 text-[13px] text-muted">{order.customer_note}</div>
                        )}
                        {order.admin_note && (
                          <div className="mt-1 rounded-xl border border-line bg-surface px-2 py-1 text-[13px] text-success">
                            {t.orders.manualNotePrefix} {order.admin_note}
                          </div>
                        )}
                        {order.last_error && (
                          <div className="mt-1 text-[13px] text-danger">{order.last_error}</div>
                        )}
                      </td>

                      <td
                        data-label={t.orders.colQty}
                        className="whitespace-nowrap px-4 py-3 text-right align-top tabular-nums text-ink"
                      >
                        {formatNumber(order.quantity)}
                        {order.runs ? <div className="text-[13px] text-muted">{order.runs}x</div> : null}
                      </td>

                      <td
                        data-label={order.order_type === 'manual' ? (locale === 'vi' ? 'Tiến độ' : 'Progress') : t.orders.colProgress}
                        className="order-progress whitespace-nowrap px-4 py-3 text-right align-top text-[13px] tabular-nums text-muted"
                      >
                        {order.order_type === 'manual' ? (
                          <details className="text-left">
                            <summary className="cursor-pointer text-accent-text hover:underline">
                              {locale === 'vi' ? 'Xem tiến độ' : 'Show progress'}
                            </summary>
                            <div className="mt-3"><ManualTimeline order={order} locale={locale}/></div>
                          </details>
                        ) : (
                          <>
                            <div>
                              {locale === 'vi' ? 'Ban đầu' : 'Start'}: {formatNumber(order.start_count)}
                            </div>
                            <div>
                              {locale === 'vi' ? 'Còn lại' : 'Remains'}: {formatNumber(order.remains)}
                            </div>
                          </>
                        )}
                      </td>

                      <td
                        data-label={t.orders.colCharge}
                        className="whitespace-nowrap px-4 py-3 text-right align-top tabular-nums"
                      >
                        <div className="font-semibold text-ink">{formatVnd(order.total_charge_vnd)}</div>
                        {order.refunded_vnd > 0 && (
                          <div className="text-[13px] text-success">+{formatVnd(order.refunded_vnd)}</div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 align-top">
                        <StatusBadge status={order.status} locale={locale}>
                          {order.status === 'Processing'
                            ? locale === 'vi'
                              ? 'Đang kiểm tra'
                              : 'Processing'
                            : undefined}
                        </StatusBadge>
                        {order.refill_status && (
                          <div className="mt-1 text-[13px] text-success">Refill: {order.refill_status}</div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                        <div className="inline-flex items-center gap-2">
                          {order.can_refill && (
                            <PressButton
                              type="button"
                              onClick={() =>
                                router.post(`/orders/${order.id}/refill`, {}, { preserveScroll: true })
                              }
                              className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] font-medium text-ink hover:border-accent"
                            >
                              <RotateCcw className="h-3 w-3" />
                              {t.desk.refill}
                            </PressButton>
                          )}
                          {order.can_cancel && (
                            <PressButton
                              type="button"
                              onClick={() =>
                                router.post(`/orders/${order.id}/cancel`, {}, { preserveScroll: true })
                              }
                              className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-danger-soft px-2.5 py-1 text-[13px] font-medium text-danger hover:bg-danger-soft"
                            >
                              <XCircle className="h-3 w-3" />
                              {locale === 'vi' ? 'Hủy đơn' : 'Cancel order'}
                            </PressButton>
                          )}
                          {!order.can_refill && !order.can_cancel && (
                            <span className="text-[13px] text-muted">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </DataTable>
          </FadeIn>
        )}

        {orders?.last_page > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
            <span>
              {orders.current_page} / {orders.last_page} ({orders.total})
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {orders.links.map((link, idx) => (
                <PressButton
                  key={idx}
                  type="button"
                  disabled={!link.url}
                  onClick={() =>
                    link.url &&
                    router.visit(link.url, {
                      preserveState: true,
                      onStart: () => setLoading(true),
                      onFinish: () => setLoading(false),
                    })
                  }
                  className={`rounded-xl border px-2.5 py-1 ${
                    link.active
                      ? 'border-accent bg-accent text-on-accent font-semibold'
                      : 'border-line bg-surface text-ink disabled:opacity-40'
                  }`}
                  dangerouslySetInnerHTML={{ __html: link.label }}
                />
              ))}
            </div>
          </div>
        )}
      </ListState>
    </CustomerLayout>
  );
}
