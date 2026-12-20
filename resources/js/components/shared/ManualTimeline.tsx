import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { PressButton } from '@/components/Motion';
import type { Locale, OrderItem, Paginated } from '@/types/smm';
import { formatDateTime, formatVnd } from '@/utils/format';
import { ErrorState, Skeleton } from './RequestState';
import { StatusBadge } from './StatusBadge';
import EmptyState from './EmptyState';

export function ManualTimeline({ order, locale }: { order: OrderItem; locale: Locale }) {
  const vi = locale === 'vi';
  return (
    <ol className="space-y-3 text-left text-[13px]">
      {order.created_at && (
        <li className="relative flex items-center gap-2 whitespace-nowrap">
          <span className="absolute left-[5px] top-full h-4 border-l border-line" aria-hidden />
          <span aria-hidden className="h-3 w-3 rounded-md border border-accent" />
          <span>
            {vi ? 'Tạo đơn' : 'Created'} · {formatDateTime(order.created_at)}
          </span>
        </li>
      )}
      <li aria-current="step" className="flex flex-wrap items-center gap-2">
        <span aria-hidden className="h-3 w-3 rounded-md bg-accent" />
        <span className="sr-only">{vi ? 'Hiện tại' : 'Current'}</span>
        <StatusBadge status={order.status} locale={locale}>
          {order.status === 'Processing' ? (vi ? 'Đang kiểm tra' : 'Processing') : undefined}
        </StatusBadge>
      </li>
    </ol>
  );
}

export function ManualHistory({ locale }: { locale: Locale }) {
  const vi = locale === 'vi';
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [orders, setOrders] = useState<Paginated<OrderItem> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    setOrders(null);
    fetch('/orders?page=' + page, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const payload = await response.json();
        if (!Array.isArray(payload.orders?.data)) throw new Error();
        if (!controller.signal.aborted) setOrders(payload.orders);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [page, attempt]);

  const manual = orders?.data.filter((o) => o.order_type === 'manual') ?? [];
  return (
    <section className="mt-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{vi ? 'Theo dõi đơn thủ công' : 'Track manual orders'}</h2>
        <PressButton
          className="min-h-11 text-sm font-medium text-accent-text"
          onClick={() => setAttempt((n) => n + 1)}
        >
          {vi ? 'Làm mới' : 'Refresh'}
        </PressButton>
      </div>
      {failed ? (
        <ErrorState onRetry={() => setAttempt((n) => n + 1)} />
      ) : !orders ? (
        <Skeleton />
      ) : (
        <>
          {!manual.length ? (
            <EmptyState
              title={vi ? 'Không có đơn thủ công trên trang này.' : 'No manual orders on this page.'}
            >
              <Link className="mt-4 inline-block text-accent-text" href="/orders">
                {vi ? 'Xem tất cả đơn' : 'View all orders'}
              </Link>
            </EmptyState>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {manual.map((order) => (
                <article
                  key={order.id}
                  className="interactive-card space-y-4 rounded-xl border border-line bg-surface p-5"
                >
                  <Link className="font-semibold hover:text-accent-text" href={'/orders?search=' + order.id}>
                    #{order.id} · {vi ? order.service_name_vi : order.service_name_en}
                  </Link>
                  <ManualTimeline order={order} locale={locale} />
                  {order.admin_note && <p className="whitespace-pre-line text-sm">{order.admin_note}</p>}
                  {order.refunded_vnd > 0 && (
                    <p className="text-sm tabular-nums text-success">
                      {vi ? 'Đã hoàn' : 'Refunded'} {formatVnd(order.refunded_vnd)}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
          {orders.last_page > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <PressButton
                disabled={page <= 1}
                className="min-h-11 disabled:opacity-50"
                onClick={() => setPage(page - 1)}
              >
                {vi ? 'Trước' : 'Previous'}
              </PressButton>
              <span>
                {vi ? 'Trang lịch sử đơn' : 'Order history page'} {page} / {orders.last_page}
              </span>
              <PressButton
                disabled={page >= orders.last_page}
                className="min-h-11 disabled:opacity-50"
                onClick={() => setPage(page + 1)}
              >
                {vi ? 'Sau' : 'Next'}
              </PressButton>
            </div>
          )}
        </>
      )}
    </section>
  );
}
