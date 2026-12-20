import { StatusBadge } from '@/components/shared/StatusBadge';
import { Trash2, Star } from 'lucide-react';
import { router } from '@inertiajs/react';
import { DataTable } from '@/components/shared/DataTable';
import EmptyState from '@/components/shared/EmptyState';
import type { AdminState } from './useAdminDashboard';

export function FeedbackTab({ feedbacks, locale, tr }: AdminState) {
  return (
    <section className="overflow-x-auto rounded-xl border border-line bg-surface">
      <DataTable>
        <thead className="bg-surface text-[13px] font-medium text-muted">
          <tr>
            <th className="px-4 py-3">{tr('Khách hàng', 'Customer')}</th>
            <th className="px-4 py-3">{tr('Đánh giá', 'Reviews')}</th>
            <th className="px-4 py-3">{tr('Nội dung', 'Content')}</th>
            <th className="px-4 py-3">{tr('Trạng thái', 'Status')}</th>
            <th className="px-4 py-3 text-right">{tr('Thao tác', 'Actions')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {feedbacks.length === 0 ? (
            <tr>
              <td colSpan={5}>
                <EmptyState title={tr('Chưa có đánh giá nào từ khách hàng.', 'No customer reviews yet.')} />
              </td>
            </tr>
          ) : (
            feedbacks.map((fb) => (
              <tr key={fb.id} className="hover:bg-accent-soft">
                <td className="px-4 py-3 align-top">
                  <div className="text-[13px] font-semibold text-ink">{fb.user_name}</div>
                  <div className="text-[13px] text-muted">{fb.user_email}</div>
                  {fb.order_id && (
                    <div className="tabular-nums text-[13px] text-muted">
                      {tr('Đơn #', 'Order #')}
                      {fb.order_id}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 align-top">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < fb.rating ? 'fill-warning text-warning' : 'text-muted'
                        }`}
                      />
                    ))}
                  </div>
                </td>
                <td className="max-w-md px-4 py-3 align-top text-[13px] text-muted">{fb.comment}</td>
                <td className="px-4 py-3 align-top">
                  <StatusBadge status={fb.is_approved ? 'approved' : 'pending'} locale={locale}>
                    {fb.is_approved ? tr('Đang hiển thị', 'Published') : tr('Chờ duyệt', 'Pending review')}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3 text-right align-top">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        router.patch(
                          `/admin/feedbacks/${fb.id}`,
                          { is_approved: !fb.is_approved },
                          { preserveScroll: true },
                        )
                      }
                      className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] font-medium text-accent-text hover:bg-accent-hover hover:text-on-accent"
                    >
                      {fb.is_approved ? tr('Ẩn', 'Hide') : tr('Duyệt hiển thị', 'Publish')}
                    </button>
                    <button
                      type="button"
                      onClick={() => router.delete(`/admin/feedbacks/${fb.id}`, { preserveScroll: true })}
                      className="rounded-xl border border-danger-soft px-2 py-1 text-[13px] text-danger hover:bg-danger-soft"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </DataTable>
    </section>
  );
}
