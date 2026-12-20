import { RefreshCw, Check, Plus, FolderTree, Percent } from 'lucide-react';
import { Head } from '@inertiajs/react';
import { formatDateTime, formatVnd } from '@/utils/format';
import { FilterTab, Count, FadeIn } from '@/components/Motion';
import AdminLayout from '@/Layouts/AdminLayout';
import { useAdminDashboard, type AdminDashboardProps, type AdminTab } from './useAdminDashboard';
import { ServicesTab } from './ServicesTab';
import { CategoriesTab } from './CategoriesTab';
import { ManualOrdersTab } from './ManualOrdersTab';
import { DepositsTab } from './DepositsTab';
import { ProvidersTab } from './ProvidersTab';
import { AnnouncementsTab } from './AnnouncementsTab';
import { FeedbackTab } from './FeedbackTab';

export default function AdminDashboard(props: AdminDashboardProps) {
  const state = useAdminDashboard(props);
  const {
    services,
    providers,
    announcements,
    locale,
    tr,
    t,
    activeTab,
    setActiveTab,
    source,
    syncing,
    setShowManualCreator,
    chooseSource,
    handleSyncServices,
    handleRemapCategories,
    pendingDepositsCount,
    pendingManualCount,
    pendingFeedbackCount,
  } = state;
  return (
    <AdminLayout>
      <Head title={t.admin.title} />

      <div className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t.admin.title}</h1>
          <p className="mt-1 text-sm text-muted">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <details className="relative">
            <summary className="cursor-pointer rounded-lg border border-line px-3 py-2 text-[13px]">
              {locale === 'vi' ? 'Cài đặt danh mục' : 'Category settings'}
            </summary>
            <div className="absolute left-0 sm:left-auto sm:right-0 z-20 grid w-56 gap-2 rounded-xl border border-line bg-surface p-2 shadow-sm">
              <button
                type="button"
                className="p-2 text-left text-sm"
                onClick={(event) => {
                  event.currentTarget.closest('details')?.removeAttribute('open');
                  setActiveTab('categories');
                }}
              >
                {locale === 'vi' ? 'Quản lý danh mục' : 'Manage categories'}
              </button>
              <button
                type="button"
                onClick={handleRemapCategories}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-[13px] font-medium text-muted hover:border-line hover:bg-accent-soft disabled:opacity-50"
              >
                <FolderTree className="h-3.5 w-3.5" />
                <span>{t.admin.remapCategories}</span>
              </button>
            </div>
          </details>

          <button
            type="button"
            onClick={handleSyncServices}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-[13px] font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'motion-safe:animate-spin' : ''}`} />
            <span>{syncing ? t.admin.syncing : t.admin.syncServices}</span>
          </button>
        </div>
      </div>

      <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab('manual_orders')}
          className="interactive-card flex min-h-24 items-center justify-between rounded-xl border border-line bg-surface p-4 text-left transition-all duration-150 hover:border-accent active:scale-[0.97]"
        >
          <div>
            <div className="text-[13px] font-medium text-muted">
              {tr('Đơn thủ công chờ xử lý', 'Pending manual orders')}
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums text-ink">
              <Count value={pendingManualCount} />
            </div>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-warning-soft text-warning">
            <Check className="h-5 w-5" />
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('deposits')}
          className="interactive-card flex min-h-24 items-center justify-between rounded-xl border border-line bg-surface p-4 text-left transition-all duration-150 hover:border-accent active:scale-[0.97]"
        >
          <div>
            <div className="text-[13px] font-medium text-muted">
              {tr('Nạp VietQR chờ duyệt', 'Pending VietQR deposits')}
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums text-ink">
              <Count value={pendingDepositsCount} />
            </div>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-success-soft text-success">
            <Percent className="h-5 w-5" />
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('services');
            setShowManualCreator(true);
          }}
          className="interactive-card flex min-h-24 items-center justify-between rounded-xl border border-line bg-surface p-4 text-left transition-all duration-150 hover:border-accent active:scale-[0.97]"
        >
          <div>
            <div className="text-[13px] font-medium text-muted">{tr('Dịch vụ riêng', 'Custom services')}</div>
            <div className="mt-2 text-sm font-semibold text-ink">{tr('+ Thêm dịch vụ', '+ Add service')}</div>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent-text">
            <Plus className="h-5 w-5" />
          </span>
        </button>
        <button
          type="button"
          onClick={handleSyncServices}
          disabled={syncing}
          className="interactive-card flex min-h-24 items-center justify-between rounded-xl border border-line bg-surface p-4 text-left transition-all duration-150 hover:border-accent active:scale-[0.97] disabled:opacity-50"
        >
          <div>
            <div className="text-[13px] font-medium text-muted">
              {tr('Nhà cung cấp API', 'API providers')}
            </div>
            <div className="mt-2 text-sm font-semibold text-ink">
              {syncing ? tr('Đang đồng bộ…', 'Syncing…') : tr('Đồng bộ ngay', 'Sync now')}
            </div>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-canvas text-muted">
            <RefreshCw className={`h-5 w-5 ${syncing ? 'motion-safe:animate-spin' : ''}`} />
          </span>
        </button>
      </section>

      {/* Provider Strip */}
      {providers.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <button
              type="button"
              key={provider.id}
              aria-pressed={source === String(provider.id)}
              onClick={() => chooseSource(String(provider.id))}
              className="supplier flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-left"
            >
              <div>
                <div className="text-sm font-semibold text-ink">{provider.name}</div>
                <div className="tabular-nums text-[13px] text-muted">
                  1 USD = {formatVnd(provider.usd_to_vnd_rate)} · Sync:{' '}
                  {formatDateTime(provider.last_synced_at)}
                </div>
              </div>
              <div className="text-right">
                <div className="tabular-nums text-base font-semibold tabular-nums text-success">
                  {provider.balance !== null ? `$${Number(provider.balance).toFixed(2)}` : '—'}
                </div>
                <div className="text-[13px] text-muted">{provider.is_active ? 'Active' : 'Inactive'}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mb-6 flex snap-x items-center gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1">
        {[
          {
            id: 'services' as AdminTab,
            label: tr('Dịch vụ & Giá', 'Services & pricing') + ` (${services.total})`,
            badge: 0,
          },
          {
            id: 'manual_orders' as AdminTab,
            label: tr('Đơn thủ công', 'Manual orders'),
            badge: pendingManualCount,
          },
          {
            id: 'deposits' as AdminTab,
            label: tr('Duyệt nạp VietQR', 'VietQR deposits'),
            badge: pendingDepositsCount,
          },
          {
            id: 'providers' as AdminTab,
            label: tr('Nhà cung cấp API', 'API providers') + ` (${providers.length})`,
            badge: 0,
          },
          {
            id: 'announcements' as AdminTab,
            label: tr('Thông báo Popup', 'Announcements') + ` (${announcements.length})`,
            badge: 0,
          },
          { id: 'feedbacks' as AdminTab, label: tr('Đánh giá', 'Reviews'), badge: pendingFeedbackCount },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <FilterTab key={tab.id} group="admin-tabs" active={active} onClick={() => setActiveTab(tab.id)}>
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="rounded-lg bg-accent px-1.5 py-0.5 tabular-nums text-[13px] font-semibold text-on-accent">
                  {tab.badge}
                </span>
              )}
            </FilterTab>
          );
        })}
      </div>
      <FadeIn key={activeTab}>
        {activeTab === 'services' && <ServicesTab {...state} />}
        {activeTab === 'categories' && <CategoriesTab {...state} />}
        {activeTab === 'manual_orders' && <ManualOrdersTab {...state} />}
        {activeTab === 'deposits' && <DepositsTab {...state} />}
        {activeTab === 'providers' && <ProvidersTab {...state} />}
        {activeTab === 'announcements' && <AnnouncementsTab {...state} />}
        {activeTab === 'feedbacks' && <FeedbackTab {...state} />}
      </FadeIn>
    </AdminLayout>
  );
}
