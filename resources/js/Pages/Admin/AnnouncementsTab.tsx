import { StatusBadge } from '@/components/shared/StatusBadge';
import { Trash2 } from 'lucide-react';
import { router } from '@inertiajs/react';
import type { AdminState } from './useAdminDashboard';

export function AnnouncementsTab({
  announcements,
  locale,
  tr,
  editingAnnouncementId,
  announcementForm,
  startEditAnnouncement,
  resetAnnouncementForm,
  submitAnnouncement,
}: AdminState) {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={submitAnnouncement}
        className="lg:col-span-5 rounded-xl border border-line bg-surface p-5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">
            {editingAnnouncementId
              ? tr('Sửa thông báo #', 'Edit announcement #') + `${editingAnnouncementId}`
              : tr('Tạo Popup chào mừng', 'Create welcome popup')}
          </h3>
          {editingAnnouncementId && (
            <button
              type="button"
              onClick={resetAnnouncementForm}
              className="text-[13px] text-muted hover:text-muted"
            >
              {tr('Hủy sửa', 'Cancel editing')}
            </button>
          )}
        </div>

        <div>
          <label className="block text-[13px] text-muted">{tr('Tiêu đề (VI)', 'Title (VI)')}</label>
          <input
            type="text"
            required
            value={announcementForm.data.title_vi}
            onChange={(e) => announcementForm.setData('title_vi', e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          />
        </div>

        <div>
          <label className="block text-[13px] text-muted">
            {tr('Tiêu đề (EN - tùy chọn)', 'Title (EN, optional)')}
          </label>
          <input
            type="text"
            value={announcementForm.data.title_en}
            onChange={(e) => announcementForm.setData('title_en', e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          />
        </div>

        <div>
          <label className="block text-[13px] text-muted">{tr('Nội dung (VI)', 'Content (VI)')}</label>
          <textarea
            rows={3}
            required
            value={announcementForm.data.content_vi}
            onChange={(e) => announcementForm.setData('content_vi', e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          />
        </div>

        <div>
          <label className="block text-[13px] text-muted">
            {tr('Nội dung (EN - tùy chọn)', 'Content (EN, optional)')}
          </label>
          <textarea
            rows={2}
            value={announcementForm.data.content_en}
            onChange={(e) => announcementForm.setData('content_en', e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          />
        </div>

        <div>
          <label className="block text-[13px] text-muted">
            {tr('Link ảnh banner (tùy chọn)', 'Banner URL (optional)')}
          </label>
          <input
            type="url"
            value={announcementForm.data.image_url}
            onChange={(e) => announcementForm.setData('image_url', e.target.value)}
            placeholder="https://..."
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[13px] text-muted">{tr('Chữ trên nút CTA', 'Button label')}</label>
            <input
              type="text"
              value={announcementForm.data.button_text}
              onChange={(e) => announcementForm.setData('button_text', e.target.value)}
              placeholder={tr('Xem ngay', 'View now')}
              className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
            />
          </div>
          <div>
            <label className="block text-[13px] text-muted">{tr('Đường dẫn nút CTA', 'Button URL')}</label>
            <input
              type="text"
              value={announcementForm.data.button_url}
              onChange={(e) => announcementForm.setData('button_url', e.target.value)}
              placeholder="#order-desk"
              className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[13px] text-muted">{tr('Bắt đầu hiển thị', 'Show from')}</label>
            <input
              type="datetime-local"
              value={announcementForm.data.starts_at}
              onChange={(e) => announcementForm.setData('starts_at', e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-surface px-2 py-1.5 text-[13px] text-ink"
            />
          </div>
          <div>
            <label className="block text-[13px] text-muted">{tr('Kết thúc hiển thị', 'Show until')}</label>
            <input
              type="datetime-local"
              value={announcementForm.data.ends_at}
              onChange={(e) => announcementForm.setData('ends_at', e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-surface px-2 py-1.5 text-[13px] text-ink"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-[13px] text-muted">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={announcementForm.data.is_active}
              onChange={(e) => announcementForm.setData('is_active', e.target.checked)}
            />
            {tr('Đang bật', 'Active')}
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={announcementForm.data.show_once_per_session}
              onChange={(e) => announcementForm.setData('show_once_per_session', e.target.checked)}
            />
            {tr('1 lần / phiên truy cập', 'Once per session')}
          </label>
        </div>

        <button
          type="submit"
          disabled={announcementForm.processing}
          className="w-full rounded-xl bg-accent px-4 py-2 text-[13px] font-semibold text-on-accent hover:bg-accent-hover"
        >
          {editingAnnouncementId ? tr('Cập nhật Popup', 'Update popup') : tr('Tạo Popup mới', 'Create popup')}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {announcements.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-6 text-sm text-muted">
            {tr('Chưa có thông báo popup nào.', 'No announcements yet.')}
          </div>
        ) : (
          announcements.map((ann) => (
            <div key={ann.id} className="rounded-xl border border-line bg-surface p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={ann.is_active ? 'active' : 'inactive'} locale={locale}>
                      {ann.is_active ? tr('Đang bật', 'Active') : tr('Đang tắt', 'Inactive')}
                    </StatusBadge>
                    <h4 className="text-sm font-semibold text-ink">{ann.title_vi}</h4>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-[13px] text-muted">{ann.content_vi}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      router.patch(
                        `/admin/announcements/${ann.id}`,
                        { is_active: !ann.is_active },
                        { preserveScroll: true },
                      )
                    }
                    className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] text-muted hover:bg-accent-soft"
                  >
                    {ann.is_active ? tr('Tắt', 'Disable') : tr('Bật', 'Enable')}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditAnnouncement(ann)}
                    className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] text-muted hover:bg-accent-soft"
                  >
                    {tr('Sửa', 'Edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      router.delete(`/admin/announcements/${ann.id}`, {
                        preserveScroll: true,
                      })
                    }
                    className="rounded-xl border border-danger-soft px-2 py-1 text-[13px] text-danger hover:bg-danger-soft"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
