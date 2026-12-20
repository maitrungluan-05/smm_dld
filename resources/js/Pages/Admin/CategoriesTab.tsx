import { Trash2 } from 'lucide-react';
import { router } from '@inertiajs/react';
import EmptyState from '@/components/shared/EmptyState';
import type { AdminState } from './useAdminDashboard';

export function CategoriesTab({
  categories,
  tr,
  newCategoryForm,
  getCategoryDraft,
  updateCategoryDraft,
  saveCategory,
}: AdminState) {
  return (
    <section className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          newCategoryForm.transform((d) => ({
            parent_id: d.parent_id ? Number(d.parent_id) : null,
            name_vi: d.name_vi.trim(),
            name_en: d.name_en.trim(),
            sort_order: Number(d.sort_order) || 0,
            is_active: d.is_active,
          }));
          newCategoryForm.post('/admin/categories', {
            preserveScroll: true,
            onSuccess: () => newCategoryForm.reset('name_vi', 'name_en'),
          });
        }}
        className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-5 sm:items-end"
      >
        <div>
          <label className="block text-[13px] text-muted">
            {tr('Danh mục cha (trống = Cấp 1)', 'Parent category (blank for top level)')}
          </label>
          <select
            value={newCategoryForm.data.parent_id ?? ''}
            onChange={(e) => newCategoryForm.setData('parent_id', e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          >
            <option value="">{tr('-- Tạo danh mục Cấp 1 --', '-- Create top-level category --')}</option>
            {categories.map((p) => (
              <option key={p.id} value={p.id}>
                {tr('Con của:', 'Child of')} {p.name_vi}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[13px] text-muted">{tr('Tên tiếng Việt', 'Vietnamese name')}</label>
          <input
            type="text"
            required
            value={newCategoryForm.data.name_vi}
            onChange={(e) => newCategoryForm.setData('name_vi', e.target.value)}
            placeholder={tr('VD: Buff Follow', 'e.g. Followers')}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          />
        </div>
        <div>
          <label className="block text-[13px] text-muted">{tr('Tên tiếng Anh', 'English name')}</label>
          <input
            type="text"
            required
            value={newCategoryForm.data.name_en}
            onChange={(e) => newCategoryForm.setData('name_en', e.target.value)}
            placeholder={tr('VD: Followers', 'e.g. Followers')}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
          />
        </div>
        <div>
          <label className="block text-[13px] text-muted">{tr('Thứ tự', 'Position')}</label>
          <input
            type="number"
            value={newCategoryForm.data.sort_order}
            onChange={(e) => newCategoryForm.setData('sort_order', e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 tabular-nums text-[13px] text-ink"
          />
        </div>
        <button
          type="submit"
          disabled={newCategoryForm.processing}
          className="rounded-xl bg-accent px-4 py-2 text-[13px] font-semibold text-on-accent hover:bg-accent-hover"
        >
          {tr('Thêm danh mục', 'Add category')}
        </button>
      </form>

      <div className="space-y-3">
        {!categories.length && <EmptyState title={tr('Chưa có danh mục', 'No categories yet')} />}
        {categories.map((parent) => {
          const pDraft = getCategoryDraft(parent);
          return (
            <div key={parent.id} className="rounded-xl border border-line bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/80 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pDraft.is_active}
                    onChange={(e) => {
                      updateCategoryDraft(parent, { is_active: e.target.checked });
                      saveCategory(parent, { is_active: e.target.checked });
                    }}
                  />
                  <input
                    type="text"
                    value={pDraft.name_vi}
                    onChange={(e) => updateCategoryDraft(parent, { name_vi: e.target.value })}
                    className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] font-semibold text-ink"
                  />
                  <input
                    type="text"
                    value={pDraft.name_en}
                    onChange={(e) => updateCategoryDraft(parent, { name_en: e.target.value })}
                    className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] text-muted"
                  />
                  <input
                    type="number"
                    value={pDraft.sort_order}
                    onChange={(e) => updateCategoryDraft(parent, { sort_order: e.target.value })}
                    className="w-16 rounded-xl border border-line bg-surface px-2 py-1 text-right tabular-nums text-[13px] text-muted"
                  />
                  <span className="tabular-nums text-[13px] text-muted">({parent.services_count} dv)</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => saveCategory(parent)}
                    className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] text-muted hover:bg-accent-hover hover:text-on-accent"
                  >
                    {tr('Lưu', 'Save')}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.delete(`/admin/categories/${parent.id}`, { preserveScroll: true })}
                    className="rounded-xl border border-danger-soft px-2 py-1 text-[13px] text-danger hover:bg-danger-soft"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {parent.children && parent.children.length > 0 && (
                <div className="divide-y divide-line">
                  {parent.children.map((sub) => {
                    const sDraft = getCategoryDraft(sub);
                    return (
                      <div
                        key={sub.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 pl-8"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="checkbox"
                            checked={sDraft.is_active}
                            onChange={(e) => {
                              updateCategoryDraft(sub, { is_active: e.target.checked });
                              saveCategory(sub, { is_active: e.target.checked });
                            }}
                          />
                          <input
                            type="text"
                            value={sDraft.name_vi}
                            onChange={(e) => updateCategoryDraft(sub, { name_vi: e.target.value })}
                            className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] text-ink"
                          />
                          <input
                            type="text"
                            value={sDraft.name_en}
                            onChange={(e) => updateCategoryDraft(sub, { name_en: e.target.value })}
                            className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] text-muted"
                          />
                          <input
                            type="number"
                            value={sDraft.sort_order}
                            onChange={(e) => updateCategoryDraft(sub, { sort_order: e.target.value })}
                            className="w-16 rounded-xl border border-line bg-surface px-2 py-1 text-right tabular-nums text-[13px] text-muted"
                          />
                          <span className="tabular-nums text-[13px] text-muted">
                            ({sub.services_count} dv)
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => saveCategory(sub)}
                            className="rounded-xl border border-line bg-surface px-2.5 py-1 text-[13px] text-muted hover:bg-accent-hover hover:text-on-accent"
                          >
                            {tr('Lưu', 'Save')}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              router.delete(`/admin/categories/${sub.id}`, {
                                preserveScroll: true,
                              })
                            }
                            className="rounded-xl border border-danger-soft px-2 py-1 text-[13px] text-danger hover:bg-danger-soft"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
