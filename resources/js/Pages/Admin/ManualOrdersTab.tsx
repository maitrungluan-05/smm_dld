import { router } from '@inertiajs/react';
import { formatVnd } from '@/utils/format';
import { DataTable } from '@/components/shared/DataTable';
import EmptyState from '@/components/shared/EmptyState';
import type { AdminState } from './useAdminDashboard';

export function ManualOrdersTab({ manualOrders, tr, setManualOrderDrafts, getManualOrderDraft }: AdminState) {
  return (
    <section className="overflow-x-auto rounded-xl border border-line bg-surface">
      <DataTable>
        <thead className="bg-surface text-[13px] font-medium text-muted">
          <tr>
            <th className="px-4 py-3">{tr('Đơn / Khách', 'Order / Customer')}</th>
            <th className="px-4 py-3">{tr('Dịch vụ & Link / UID', 'Service & Link / UID')}</th>
            <th className="px-4 py-3 text-right">{tr('Đã thu', 'Charged')}</th>
            <th className="px-4 py-3">{tr('Trạng thái', 'Status')}</th>
            <th className="px-4 py-3">{tr('Ghi chú phản hồi (Admin)', 'Reply to customer')}</th>
            <th className="px-4 py-3 text-right">{tr('Cập nhật', 'Update')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {manualOrders.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState title={tr('Chưa có đơn hàng thủ công nào.', 'No manual orders yet.')} />
              </td>
            </tr>
          ) : (
            manualOrders.map((order) => {
              const draft = getManualOrderDraft(order);
              return (
                <tr key={order.id} className="hover:bg-accent-soft">
                  <td className="px-4 py-3 align-top">
                    <div className="tabular-nums text-[13px] font-semibold text-ink">#{order.id}</div>
                    <div className="text-[13px] font-medium text-muted">{order.user_name}</div>
                    <div className="text-[13px] text-muted">{order.user_email}</div>
                  </td>
                  <td className="max-w-xs px-4 py-3 align-top">
                    <div className="text-[13px] font-semibold text-success">{order.service_name}</div>
                    <div className="mt-1 tabular-nums text-[13px] text-muted break-all">{order.link}</div>
                    {order.customer_note && (
                      <div className="mt-1 rounded-xl border border-line bg-surface p-2 text-[13px] text-muted">
                        {order.customer_note}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right align-top tabular-nums text-[13px] font-semibold text-ink">
                    {formatVnd(order.total_charge_vnd)}
                    {order.refunded_vnd > 0 && (
                      <div className="text-[13px] text-success">
                        {tr('Đã hoàn', 'Refunded')} {formatVnd(order.refunded_vnd)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setManualOrderDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, status: e.target.value },
                        }))
                      }
                      className="rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
                    >
                      <option value="Pending">{tr('Pending (Chờ xử lý)', 'Pending')}</option>
                      <option value="Processing">{tr('Processing (Đang kiểm tra)', 'Processing')}</option>
                      <option value="In progress">{tr('In progress (Đang xử lý)', 'In progress')}</option>
                      <option value="Completed">{tr('Completed (Hoàn thành)', 'Completed')}</option>
                      <option value="Canceled">
                        {tr('Canceled (Hủy & Hoàn tiền)', 'Canceled & refunded')}
                      </option>
                    </select>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <input
                      type="text"
                      value={draft.admin_note}
                      onChange={(e) =>
                        setManualOrderDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, admin_note: e.target.value },
                        }))
                      }
                      placeholder={tr('Nhập ghi chú gửi khách...', 'Enter a message for the customer...')}
                      className="w-56 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
                    />
                  </td>
                  <td className="px-4 py-3 text-right align-top">
                    <button
                      type="button"
                      onClick={() =>
                        router.patch(
                          `/admin/manual-orders/${order.id}`,
                          {
                            status: draft.status,
                            admin_note: draft.admin_note,
                          },
                          {
                            preserveScroll: true,
                          },
                        )
                      }
                      className="rounded-xl bg-accent px-3 py-1.5 text-[13px] font-semibold text-on-accent hover:bg-accent-hover"
                    >
                      {tr('Cập nhật', 'Update')}
                    </button>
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
