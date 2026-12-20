import { router } from '@inertiajs/react';
import EmptyState from '@/components/shared/EmptyState';
import type { AdminState } from './useAdminDashboard';

export function ProvidersTab({
  providers,
  tr,
  editingProviderId,
  providerForm,
  editProvider,
  resetProviderForm,
  submitProvider,
}: AdminState) {
  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.7fr)]">
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="border-b border-line px-5 py-4">
          <h2 className="font-semibold text-ink">{tr('Nhà cung cấp API v2', 'API v2 providers')}</h2>
          <p className="mt-1 text-[13px] text-muted">
            {tr(
              'Khóa API luôn được ẩn và không gửi xuống trình duyệt.',
              'Saved API keys are not sent to the browser.',
            )}
          </p>
        </div>
        <div className="divide-y divide-line">
          {providers.length === 0 ? (
            <EmptyState title={tr('Chưa có nhà cung cấp.', 'No providers yet.')} />
          ) : (
            providers.map((provider) => (
              <div
                key={provider.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-ink">{provider.name}</div>
                  <div className="truncate text-[13px] text-muted">{provider.api_url}</div>
                  <div className="mt-1 text-[13px] text-muted">
                    {provider.slug} · {provider.currency} ·{' '}
                    {provider.has_api_key
                      ? tr('Đã lưu API key', 'API key saved')
                      : tr('Thiếu API key', 'API key missing')}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => editProvider(provider)}
                    className="rounded-lg border border-line px-3 py-2 text-[13px] text-muted"
                  >
                    {tr('Sửa', 'Edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.delete(`/admin/providers/${provider.id}`, { preserveScroll: true })}
                    className="rounded-lg border border-danger-soft px-3 py-2 text-[13px] text-danger"
                  >
                    {tr('Xóa / Tắt', 'Remove / Disable')}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <form onSubmit={submitProvider} className="space-y-4 rounded-xl border border-line bg-surface p-5">
        <div>
          <h2 className="font-semibold text-ink">
            {editingProviderId
              ? tr('Cập nhật provider', 'Update provider')
              : tr('Thêm provider', 'Add provider')}
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            {tr('Tương thích chuẩn API v2: POST key + action.', 'API v2 compatible. POST key + action.')}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            aria-label={tr('Tên nhà cung cấp', 'Provider name')}
            value={providerForm.data.name}
            onChange={(e) => providerForm.setData('name', e.target.value)}
            placeholder={tr('Tên provider', 'Provider name')}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
          />
          <input
            required
            aria-label={'Slug'}
            value={providerForm.data.slug}
            onChange={(e) => providerForm.setData('slug', e.target.value)}
            placeholder="slug"
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
          />
        </div>
        <input
          required
          type="url"
          aria-label={'API URL'}
          value={providerForm.data.api_url}
          onChange={(e) => providerForm.setData('api_url', e.target.value)}
          placeholder="https://provider.example/api/v2"
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
        />
        <input
          required={!editingProviderId}
          type="password"
          aria-label={'API key'}
          value={providerForm.data.api_key}
          onChange={(e) => providerForm.setData('api_key', e.target.value)}
          placeholder={
            editingProviderId
              ? tr('Để trống để giữ API key hiện tại', 'Leave blank to keep current API key')
              : 'API key'
          }
          autoComplete="new-password"
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            aria-label={tr('Tiền tệ', 'Currency')}
            value={providerForm.data.currency}
            onChange={(e) => providerForm.setData('currency', e.target.value.toUpperCase())}
            placeholder="USD"
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            min="1"
            step="1"
            aria-label={tr('Tỷ giá USD sang VND', 'USD to VND exchange rate')}
            value={providerForm.data.usd_to_vnd_rate}
            onChange={(e) => providerForm.setData('usd_to_vnd_rate', e.target.value)}
            placeholder="26000"
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={providerForm.data.is_active}
            onChange={(e) => providerForm.setData('is_active', e.target.checked)}
          />{' '}
          {tr('Kích hoạt đồng bộ', 'Enable sync')}
        </label>
        {Object.keys(providerForm.errors).length > 0 && (
          <p className="text-[13px] text-danger">{Object.values(providerForm.errors)[0]}</p>
        )}
        <div className="flex gap-2">
          <button
            disabled={providerForm.processing}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent disabled:opacity-50"
          >
            {editingProviderId ? tr('Lưu thay đổi', 'Save changes') : tr('Thêm provider', 'Add provider')}
          </button>
          {editingProviderId && (
            <button
              type="button"
              onClick={resetProviderForm}
              className="rounded-lg border border-line px-4 py-2 text-sm"
            >
              {tr('Hủy', 'Cancel')}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
