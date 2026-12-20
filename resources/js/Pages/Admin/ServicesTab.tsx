import { Search, Plus, Percent } from 'lucide-react';
import { router } from '@inertiajs/react';
import { rateLabel } from '@/utils/serviceRate';
import { DataTable } from '@/components/shared/DataTable';
import EmptyState from '@/components/shared/EmptyState';
import type { AdminState } from './useAdminDashboard';

export function ServicesTab({
  services,
  categories,
  providers,
  locale,
  tr,
  decodeCategory,
  search,
  setSearch,
  activeFilter,
  setActiveFilter,
  catFilter,
  setCatFilter,
  source,
  showManualCreator,
  setShowManualCreator,
  providerOptions,
  bulkForm,
  manualServiceForm,
  getServiceDraft,
  updateServiceDraft,
  saveService,
  applyServiceFilters,
  chooseSource,
  handleBulkMarkup,
  handleCreateManualService,
}: AdminState) {
  return (
    <section className="space-y-4">
      {/* Bulk Markup + Create Manual Toolbar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <form
          onSubmit={handleBulkMarkup}
          className="lg:col-span-8 flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-3.5"
        >
          <label className="grid gap-1 text-[13px]">
            {locale === 'vi' ? 'Nhà cung cấp' : 'Provider'}
            <select
              className="rounded-xl border border-line p-2"
              value={bulkForm.data.provider_id}
              onChange={(e) => bulkForm.setData('provider_id', e.target.value)}
            >
              <option value="">{locale === 'vi' ? 'Tất cả nguồn API' : 'All API providers'}</option>
              {providerOptions}
            </select>
            {bulkForm.errors.provider_id}
          </label>
          <div className="min-w-[200px] flex-1 basis-56">
            <label className="block text-[13px] font-medium text-muted">
              {tr('Áp dụng lãi % hàng loạt theo danh mục', 'Bulk markup by category')}
            </label>
            <select
              value={bulkForm.data.category_id}
              onChange={(e) => bulkForm.setData('category_id', e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink focus:border-accent"
            >
              {categories.map((parent) => (
                <optgroup key={parent.id} label={parent.name_vi}>
                  <option value={parent.id}>
                    {tr('[Toàn bộ nhóm]', '[Entire group]')} {parent.name_vi} ({parent.services_count})
                  </option>
                  {parent.children?.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      ↳ {sub.name_vi} ({sub.services_count})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="w-28">
            <label className="block text-[13px] font-medium text-muted">{tr('Lãi (%)', 'Markup (%)')}</label>
            <input
              type="number"
              min="0"
              max="10000"
              step="1"
              required
              value={bulkForm.data.markup_percent}
              onChange={(e) => bulkForm.setData('markup_percent', e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 tabular-nums text-[13px] text-ink focus:border-accent"
            />
          </div>

          <label className="flex items-center gap-1.5 pb-1.5 text-[13px] text-muted">
            <input
              type="checkbox"
              checked={bulkForm.data.clear_fixed}
              onChange={(e) => bulkForm.setData('clear_fixed', e.target.checked)}
              className="rounded-xl border-line bg-surface"
            />
            {tr('Xóa giá cố định', 'Clear fixed prices')}
          </label>

          <button
            type="submit"
            disabled={bulkForm.processing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink hover:bg-accent-soft"
          >
            <Percent className="h-3.5 w-3.5 text-accent-text" />
            {tr('Áp dụng hàng loạt', 'Apply changes')}
          </button>
        </form>

        <div className="lg:col-span-4 flex items-center justify-end">
          <button
            type="button"
            onClick={() => setShowManualCreator((prev) => !prev)}
            className="inline-flex w-full lg:w-auto items-center justify-center gap-1.5 rounded-xl border border-accent bg-accent px-4 py-2.5 text-[13px] font-semibold text-on-accent hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" />
            {tr('Tạo dịch vụ thủ công', 'Create manual service')}
          </button>
        </div>
      </div>

      {showManualCreator && (
        <form
          onSubmit={handleCreateManualService}
          className="rounded-xl border border-line bg-surface p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">
              {tr('Thêm dịch vụ thủ công', 'Add manual service')}
            </h3>
            <button
              type="button"
              onClick={() => setShowManualCreator(false)}
              className="text-[13px] text-muted hover:text-muted"
            >
              {tr('Đóng', 'Close')}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[13px] text-muted">
                {tr('Danh mục 2 cấp', 'Two-level categories')}
              </label>
              <select
                required
                value={manualServiceForm.data.category_id}
                onChange={(e) => manualServiceForm.setData('category_id', e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
              >
                {categories.map((parent) => (
                  <optgroup key={parent.id} label={parent.name_vi}>
                    <option value={parent.id}>{parent.name_vi}</option>
                    {parent.children?.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        ↳ {sub.name_vi}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] text-muted">
                {tr('Tên tiếng Việt', 'Vietnamese name')}
              </label>
              <input
                type="text"
                required
                value={manualServiceForm.data.display_name_vi}
                onChange={(e) => manualServiceForm.setData('display_name_vi', e.target.value)}
                placeholder={tr('Mở khóa Facebook 956 / 282...', 'Facebook account recovery 956 / 282...')}
                className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
              />
            </div>

            <div>
              <label className="block text-[13px] text-muted">
                {tr('Tên tiếng Anh (EN)', 'English name')}
              </label>
              <input
                type="text"
                required
                value={manualServiceForm.data.raw_name}
                onChange={(e) => manualServiceForm.setData('raw_name', e.target.value)}
                placeholder="Facebook Account Recovery..."
                className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[13px] text-muted">
                  {tr('Giá (VND) ·', 'Price (VND) ·')}{' '}
                  {Number(manualServiceForm.data.min) === 1 && Number(manualServiceForm.data.max) === 1
                    ? tr('trọn gói', 'per package')
                    : tr('nhập tổng giá của 1.000 gói', 'enter the total for 1,000 packages')}
                </label>
                <input
                  type="number"
                  min="1000"
                  required
                  value={manualServiceForm.data.price_vnd}
                  onChange={(e) => manualServiceForm.setData('price_vnd', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-surface px-2 py-1.5 tabular-nums text-[13px] text-ink"
                />
              </div>
              <div>
                <label className="block text-[13px] text-muted">Min</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={manualServiceForm.data.min}
                  onChange={(e) => manualServiceForm.setData('min', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-surface px-2 py-1.5 tabular-nums text-[13px] text-ink"
                />
              </div>
              <div>
                <label className="block text-[13px] text-muted">Max</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={manualServiceForm.data.max}
                  onChange={(e) => manualServiceForm.setData('max', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-surface px-2 py-1.5 tabular-nums text-[13px] text-ink"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[13px] text-muted">
                {tr('Mô tả tiếng Việt', 'Vietnamese description')}
              </label>
              <textarea
                rows={2}
                value={manualServiceForm.data.description_vi}
                onChange={(e) => manualServiceForm.setData('description_vi', e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
              />
            </div>
            <div>
              <label className="block text-[13px] text-muted">
                {tr('Mô tả tiếng Anh (EN)', 'English description')}
              </label>
              <textarea
                rows={2}
                value={manualServiceForm.data.description_en}
                onChange={(e) => manualServiceForm.setData('description_en', e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={manualServiceForm.processing}
              className="rounded-xl bg-accent px-4 py-1.5 text-[13px] font-semibold text-on-accent hover:bg-accent-hover"
            >
              {tr('Lưu dịch vụ thủ công', 'Save manual service')}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyServiceFilters(search, activeFilter, catFilter, source);
          }}
          className="relative w-full sm:w-80"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label={tr('Tìm dịch vụ', 'Search services')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr('Tìm tên gốc, tên Việt, mã đối tác...', 'Search by name or provider ID...')}
            className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder-muted focus:border-accent"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={tr('Danh mục', 'Category')}
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              applyServiceFilters(search, activeFilter, e.target.value, source);
            }}
            className="rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-muted"
          >
            <option value="">{tr('Tất cả danh mục', 'All categories')}</option>
            {categories.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.name_vi} ({parent.services_count})
              </option>
            ))}
          </select>

          <select
            aria-label={locale === 'vi' ? 'Nguồn / Nhà cung cấp' : 'Source / Provider'}
            value={source}
            onChange={(e) => chooseSource(e.target.value)}
            className="rounded-xl border border-line px-3 text-sm"
          >
            <option value="">{locale === 'vi' ? 'Tất cả nguồn' : 'All sources'}</option>
            <option value="manual">{locale === 'vi' ? 'Thủ công (Manual)' : 'Manual'}</option>
            {providerOptions}
          </select>

          {[
            { key: '', label: tr('Tất cả', 'All') },
            { key: '1', label: tr('Đang bật', 'Active') },
            { key: '0', label: tr('Đang tắt', 'Inactive') },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setActiveFilter(item.key);
                applyServiceFilters(search, item.key, catFilter, source);
              }}
              className={`rounded-xl border px-2.5 py-1.5 text-[13px] font-medium ${
                activeFilter === item.key
                  ? 'border-accent bg-accent text-on-accent font-semibold'
                  : 'border-line bg-surface text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <DataTable>
          <thead className="bg-surface text-[13px] font-medium text-muted">
            <tr>
              <th className="px-3 py-3">{tr('Bật/Tắt', 'Enabled')}</th>
              <th className="px-3 py-3">{tr('Mã / Tên gốc (EN)', 'ID / Original name')}</th>
              <th className="px-3 py-3">{tr('Tên tiếng Việt (tùy chọn)', 'Vietnamese name (optional)')}</th>
              <th className="px-3 py-3">{locale === 'vi' ? 'Nền tảng' : 'Platform'}</th>
              <th className="px-3 py-3 text-right">{tr('Giá gốc', 'Cost')}</th>
              <th className="px-3 py-3 text-right">{tr('Lãi %', 'Markup %')}</th>
              <th className="px-3 py-3 text-right">{tr('Giá cố định (đ)', 'Fixed price (VND)')}</th>
              <th className="px-3 py-3 text-right">{tr('Giá bán', 'Selling price')}</th>
              <th className="px-3 py-3 text-right">{tr('Lưu', 'Save')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {services.data.length === 0 ? (
              <tr>
                <td colSpan={9}>
                  <EmptyState title={tr('Không có dịch vụ khớp bộ lọc.', 'No matching services.')} />
                </td>
              </tr>
            ) : (
              services.data.map((srv) => {
                const draft = getServiceDraft(srv);
                const removed = Boolean(srv.provider_removed_at);
                const isManual = srv.service_type === 'manual';

                return (
                  <tr key={srv.id} className="hover:bg-accent-soft">
                    <td className="px-3 py-3 align-top">
                      <button
                        type="button"
                        disabled={removed}
                        onClick={() => {
                          const nextActive = !draft.is_active;
                          updateServiceDraft(srv, { is_active: nextActive });
                          saveService(srv, { is_active: nextActive });
                        }}
                        className={`inline-flex h-5 w-10 items-center rounded-lg border transition-all duration-150 ${
                          draft.is_active ? 'border-success bg-success' : 'border-line bg-surface'
                        } ${removed ? 'opacity-40 cursor-not-allowed' : ''}`}
                        aria-pressed={draft.is_active}
                        aria-label={tr('Bật/tắt dịch vụ ', 'Toggle service ') + srv.id}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-lg bg-surface transition-transform ${
                            draft.is_active ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                      {removed && (
                        <div className="mt-1 text-[13px] text-danger">
                          {tr('Đối tác đã xóa', 'Removed by provider')}
                        </div>
                      )}
                    </td>

                    <td className="max-w-xs px-3 py-3 align-top">
                      <div className="flex items-center gap-1.5 tabular-nums text-[13px] text-muted">
                        <span>#{srv.id}</span>
                        <span
                          className="source-tag"
                          data-tone={
                            isManual
                              ? 'manual'
                              : (providers ?? []).findIndex((p) => p.slug === srv.provider_slug) % 4
                          }
                        >
                          {isManual ? 'Manual' : srv.provider_name || srv.provider_slug || 'API'}
                        </span>
                        {!isManual && <span>ext:{srv.external_service_id}</span>}
                      </div>
                      <div className="mt-0.5 text-[13px] text-muted leading-snug">{srv.raw_name}</div>
                      {srv.category && (
                        <div className="mt-0.5 text-[13px] text-muted">{decodeCategory(srv.category)}</div>
                      )}
                    </td>

                    <td className="px-3 py-3 align-top">
                      <input
                        type="text"
                        value={draft.display_name_vi}
                        onChange={(e) => updateServiceDraft(srv, { display_name_vi: e.target.value })}
                        placeholder={tr('Để trống = dùng tên gốc...', 'Leave blank for original name...')}
                        className="w-52 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink placeholder-muted focus:border-accent"
                      />
                    </td>

                    <td className="px-3 py-3 align-top">
                      <span className="inline-block rounded-md border border-line px-2 py-1 text-[13px] font-medium text-muted">
                        {isManual ? 'Manual' : srv.platform || srv.category_label?.split(' / ')[0] || '—'}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-right align-top tabular-nums text-[13px] tabular-nums text-muted">
                      {isManual ? 'Manual' : `$${Number(srv.provider_rate_usd).toFixed(4)}`}
                    </td>

                    <td className="px-3 py-3 text-right align-top">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        disabled={isManual}
                        value={draft.markup_percent}
                        onChange={(e) => updateServiceDraft(srv, { markup_percent: e.target.value })}
                        className="w-16 rounded-xl border border-line bg-surface px-2 py-1.5 text-right tabular-nums text-[13px] text-ink disabled:opacity-40 focus:border-accent"
                      />
                    </td>

                    <td className="px-3 py-3 text-right align-top">
                      <input
                        type="number"
                        step="100"
                        min="0"
                        value={draft.fixed_price_vnd}
                        onChange={(e) => updateServiceDraft(srv, { fixed_price_vnd: e.target.value })}
                        placeholder={tr('Tự động', 'Automatic')}
                        className="w-24 rounded-xl border border-line bg-surface px-2 py-1.5 text-right tabular-nums text-[13px] text-ink placeholder-muted focus:border-accent"
                      />
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-right align-top tabular-nums text-sm font-semibold tabular-nums text-success">
                      {rateLabel(srv, locale === 'vi')}
                    </td>

                    <td className="px-3 py-3 text-right align-top">
                      <button
                        type="button"
                        onClick={() => saveService(srv)}
                        className="rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[13px] font-medium text-accent-text hover:bg-accent-hover hover:text-on-accent"
                      >
                        {tr('Lưu', 'Save')}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
      </div>

      {services.last_page > 1 && (
        <div className="flex items-center justify-between text-[13px] text-muted">
          <span>
            Trang {services.current_page} / {services.last_page}
          </span>
          <div className="flex items-center gap-1">
            {services.links.map((link, idx) => (
              <button
                key={idx}
                type="button"
                disabled={!link.url}
                onClick={() => link.url && router.visit(link.url, { preserveState: true })}
                className={`rounded-xl border px-2.5 py-1 ${
                  link.active
                    ? 'border-accent bg-accent text-on-accent font-semibold'
                    : 'border-line bg-surface text-muted disabled:opacity-40'
                }`}
                dangerouslySetInnerHTML={{ __html: link.label }}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
