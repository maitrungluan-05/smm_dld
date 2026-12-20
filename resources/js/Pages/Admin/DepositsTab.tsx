import { Check, X } from 'lucide-react';
import { router } from '@inertiajs/react';
import { formatDateTime, formatVnd } from '@/utils/format';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DataTable } from '@/components/shared/DataTable';
import EmptyState from '@/components/shared/EmptyState';
import type { AdminState } from './useAdminDashboard';

export function DepositsTab({ deposits, locale, tr }: AdminState) {
  return (
    <section className="overflow-x-auto rounded-xl border border-line bg-surface">
      <DataTable>
        <thead className="bg-surface text-[13px] font-medium text-muted">
          <tr>
            <th className="px-4 py-3">{tr('Mã nội dung', 'Reference')}</th>
            <th className="px-4 py-3">{tr('Khách hàng', 'Customer')}</th>
            <th className="px-4 py-3 text-right">{tr('Số tiền nạp', 'Deposit amount')}</th>
            <th className="px-4 py-3">{tr('Trạng thái', 'Status')}</th>
            <th className="px-4 py-3">{tr('Thời gian', 'Time')}</th>
            <th className="px-4 py-3 text-right">{tr('Xử lý', 'Actions')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {deposits.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState title={tr('Chưa có lệnh nạp VietQR nào.', 'No VietQR deposits yet.')} />
              </td>
            </tr>
          ) : (
            deposits.map((dep) => {
              const isPending = dep.status === 'pending';

              return (
                <tr key={dep.id} className="hover:bg-accent-soft">
                  <td className="px-4 py-3 tabular-nums text-[13px] font-semibold text-ink">
                    {dep.reference_code}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-ink">{dep.user?.name ?? '—'}</div>
                    <div className="text-[13px] text-muted">{dep.user?.email ?? '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-sm font-semibold tabular-nums text-success">
                    {formatVnd(dep.amount_vnd)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={dep.status} locale={locale} />
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[13px] text-muted">
                    {formatDateTime(dep.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isPending ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            router.post(`/admin/deposits/${dep.id}/approve`, {}, { preserveScroll: true })
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-accent px-2.5 py-1.5 text-[13px] font-semibold text-on-accent hover:bg-accent-hover"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {tr('Duyệt nạp', 'Approve')}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            router.post(`/admin/deposits/${dep.id}/reject`, {}, { preserveScroll: true })
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-danger-soft px-2.5 py-1.5 text-[13px] font-medium text-danger hover:bg-danger-soft"
                        >
                          <X className="h-3.5 w-3.5" />
                          {tr('Từ chối', 'Reject')}
                        </button>
                      </div>
                    ) : (
                      <span className="text-[13px] text-muted">{tr('Đã xử lý', 'Processed')}</span>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </DataTable>
    </section>
  );
}
