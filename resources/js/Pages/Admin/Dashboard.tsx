import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
  RefreshCw,
  Check,
  X,
  Search,
  Plus,
  Trash2,
  FolderTree,
  Star,
  Percent,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { rateLabel } from '@/utils/serviceRate';
import { useTranslations } from '@/i18n/translations';
import type {
  AdminAnnouncementItem,
  AdminCategoryNode,
  AdminFeedbackItem,
  AdminManualOrderItem,
  AdminServiceItem,
  DepositItem,
  Paginated,
  ProviderSummary,
  SharedPageProps,
} from '@/types/smm';
import { formatDateTime, formatVnd, getStatusStyle } from '@/utils/format';

function decodeCategory(value: string) {
  if (!value.includes('&')) return value;
  const decoder = document.createElement('textarea');
  decoder.innerHTML = value.replace(/</g, '&lt;');
  return decoder.value;
}

interface AdminDashboardProps {
  services: Paginated<AdminServiceItem>;
  categories: AdminCategoryNode[];
  providers: ProviderSummary[];
  deposits: DepositItem[];
  manualOrders: AdminManualOrderItem[];
  announcements: AdminAnnouncementItem[];
  feedbacks: AdminFeedbackItem[];
  filters: {
    search: string;
    active: string;
    category_id: string;
    service_type: string;
    provider_id?: string | null;
  };
}

interface ServiceRowDraft {
  is_active: boolean;
  display_name_vi: string;
  markup_percent: string;
  fixed_price_vnd: string;
}

interface CategoryDraft {
  name_vi: string;
  name_en: string;
  sort_order: string;
  is_active: boolean;
}

interface ManualOrderDraft {
  status: string;
  admin_note: string;
}

type AdminTab =
  | 'services'
  | 'categories'
  | 'manual_orders'
  | 'deposits'
  | 'providers'
  | 'announcements'
  | 'feedbacks';

export default function AdminDashboard({
  services = { data: [], current_page: 1, last_page: 1, per_page: 40, total: 0, links: [] },
  categories = [],
  providers = [],
  deposits = [],
  manualOrders = [],
  announcements = [],
  feedbacks = [],
  filters = { search: '', active: '', category_id: '', service_type: '' },
}: AdminDashboardProps) {
  const { locale } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);

  const [activeTab, setActiveTab] = useState<AdminTab>('services');
  const [search, setSearch] = useState(filters.search || '');
  const [activeFilter, setActiveFilter] = useState(filters.active || '');
  const [catFilter, setCatFilter] = useState(filters.category_id || '');
  const [source, setSource] = useState(String(filters.provider_id || (filters.service_type === 'manual' ? 'manual' : '')));
  const [syncing, setSyncing] = useState(false);
  const [showManualCreator, setShowManualCreator] = useState(false);
  const [editingProviderId, setEditingProviderId] = useState<number | null>(null);

  const [serviceDrafts, setServiceDrafts] = useState<Record<number, ServiceRowDraft>>({});
  const [categoryDrafts, setCategoryDrafts] = useState<Record<number, CategoryDraft>>({});
  const [manualOrderDrafts, setManualOrderDrafts] = useState<Record<number, ManualOrderDraft>>({});

  // Bulk markup state
  const providerOptions = (providers ?? []).map(p => <option key={p.id} value={p.id}>{p.name}</option>);
  const bulkForm = useForm({
    provider_id: filters.provider_id || '',
    category_id: categories[0]?.id ? String(categories[0].id) : '',
    markup_percent: '25',
    clear_fixed: false,
  });

  // Manual service creator
  const manualServiceForm = useForm({
    category_id:
      categories.find((c) => c.slug === 'facebook-manual')?.children?.[0]?.id?.toString() ??
      categories[0]?.children?.[0]?.id?.toString() ??
      categories[0]?.id?.toString() ??
      '',
    display_name_vi: '',
    raw_name: '',
    description_vi: '',
    description_en: '',
    price_vnd: '250000',
    min: '1',
    max: '1',
    is_active: true,
  });

  // Category creator
  const newCategoryForm = useForm<{
    parent_id: string | number | null;
    name_vi: string;
    name_en: string;
    sort_order: string | number;
    is_active: boolean;
  }>({
    parent_id: '',
    name_vi: '',
    name_en: '',
    sort_order: '10',
    is_active: true,
  });

  // Announcement editor / creator
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<number | null>(null);
  const announcementForm = useForm({
    title_vi: '',
    title_en: '',
    content_vi: '',
    content_en: '',
    image_url: '',
    button_text: '',
    button_url: '',
    is_active: true,
    show_once_per_session: true,
    starts_at: '',
    ends_at: '',
  });

  const providerForm = useForm({
    name: '', slug: '', api_url: '', api_key: '', currency: 'USD',
    usd_to_vnd_rate: '26000', is_active: true,
  });

  const editProvider = (provider: ProviderSummary) => {
    setEditingProviderId(provider.id);
    providerForm.setData({
      name: provider.name, slug: provider.slug, api_url: provider.api_url, api_key: '',
      currency: provider.currency, usd_to_vnd_rate: String(provider.usd_to_vnd_rate),
      is_active: provider.is_active,
    });
  };

  const resetProviderForm = () => {
    setEditingProviderId(null);
    providerForm.reset();
  };

  const submitProvider = (e: React.FormEvent) => {
    e.preventDefault();
    const options = { preserveScroll: true, onSuccess: resetProviderForm };
    if (editingProviderId) providerForm.patch(`/admin/providers/${editingProviderId}`, options);
    else providerForm.post('/admin/providers', options);
  };

  const getServiceDraft = (srv: AdminServiceItem): ServiceRowDraft => {
    return (
      serviceDrafts[srv.id] ?? {
        is_active: srv.is_active,
        display_name_vi: srv.display_name_vi ?? '',
        markup_percent: String(srv.markup_percent),
        fixed_price_vnd: srv.fixed_price_vnd !== null ? String(srv.fixed_price_vnd) : '',
      }
    );
  };

  const updateServiceDraft = (srv: AdminServiceItem, patch: Partial<ServiceRowDraft>) => {
    const current = getServiceDraft(srv);
    setServiceDrafts((prev) => ({
      ...prev,
      [srv.id]: { ...current, ...patch },
    }));
  };

  const saveService = (srv: AdminServiceItem, override?: Partial<ServiceRowDraft>) => {
    const draft = { ...getServiceDraft(srv), ...override };
    router.patch(
      `/admin/services/${srv.id}`,
      {
        is_active: draft.is_active,
        display_name_vi: draft.display_name_vi.trim() || null,
        markup_percent: Number(draft.markup_percent) || 0,
        fixed_price_vnd:
          draft.fixed_price_vnd.trim() !== '' ? Number(draft.fixed_price_vnd) : null,
      },
      { preserveScroll: true }
    );
  };

  const applyServiceFilters = (
    nextSearch: string,
    nextActive: string,
    nextCat: string,
    nextType: string
  ) => {
    router.get(
      '/admin',
      {
        search: nextSearch.trim(),
        active: nextActive,
        category_id: nextCat,
        service_type: nextType === 'manual' ? 'manual' : '',
        provider_id: nextType === 'manual' ? '' : nextType,
      },
      { preserveState: true, replace: true }
    );
  };

  const chooseSource = (value: string) => {
    setActiveTab('services');
    setSource(value);
    bulkForm.setData('provider_id', value === 'manual' ? '' : value);
    applyServiceFilters(search, activeFilter, catFilter, value);
  };

  const handleSyncServices = () => {
    setSyncing(true);
    router.post(
      '/admin/services/sync',
      {},
      {
        preserveScroll: true,
        onFinish: () => setSyncing(false),
      }
    );
  };

  const handleRemapCategories = () => {
    setSyncing(true);
    router.post(
      '/admin/services/remap',
      {},
      {
        preserveScroll: true,
        onFinish: () => setSyncing(false),
      }
    );
  };

  const handleBulkMarkup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkForm.data.provider_id && !window.confirm(locale === 'vi' ? 'Áp dụng cho tất cả nhà cung cấp API trong danh mục?' : 'Apply to all API providers in this category?')) return;
    bulkForm.post('/admin/services/bulk-markup', { preserveScroll: true, onSuccess: () => setServiceDrafts({}) });
  };

  const handleCreateManualService = (e: React.FormEvent) => {
    e.preventDefault();
    manualServiceForm.post('/admin/services/manual', {
      preserveScroll: true,
      onSuccess: () => {
        manualServiceForm.reset('display_name_vi', 'raw_name', 'description_vi', 'description_en');
        setShowManualCreator(false);
      },
    });
  };

  const getCategoryDraft = (cat: AdminCategoryNode): CategoryDraft => {
    return (
      categoryDrafts[cat.id] ?? {
        name_vi: cat.name_vi,
        name_en: cat.name_en,
        sort_order: String(cat.sort_order),
        is_active: cat.is_active,
      }
    );
  };

  const updateCategoryDraft = (cat: AdminCategoryNode, patch: Partial<CategoryDraft>) => {
    const current = getCategoryDraft(cat);
    setCategoryDrafts((prev) => ({ ...prev, [cat.id]: { ...current, ...patch } }));
  };

  const saveCategory = (cat: AdminCategoryNode, override?: Partial<CategoryDraft>) => {
    const draft = { ...getCategoryDraft(cat), ...override };
    router.patch(
      `/admin/categories/${cat.id}`,
      {
        name_vi: draft.name_vi.trim(),
        name_en: draft.name_en.trim(),
        sort_order: Number(draft.sort_order) || 0,
        is_active: draft.is_active,
      },
      { preserveScroll: true }
    );
  };

  const getManualOrderDraft = (order: AdminManualOrderItem): ManualOrderDraft => {
    return (
      manualOrderDrafts[order.id] ?? {
        status: order.status,
        admin_note: order.admin_note ?? '',
      }
    );
  };

  const startEditAnnouncement = (ann: AdminAnnouncementItem) => {
    setEditingAnnouncementId(ann.id);
    announcementForm.setData({
      title_vi: ann.title_vi,
      title_en: ann.title_en ?? '',
      content_vi: ann.content_vi,
      content_en: ann.content_en ?? '',
      image_url: ann.image_url ?? '',
      button_text: ann.button_text ?? '',
      button_url: ann.button_url ?? '',
      is_active: ann.is_active,
      show_once_per_session: ann.show_once_per_session,
      starts_at: ann.starts_at ?? '',
      ends_at: ann.ends_at ?? '',
    });
  };

  const resetAnnouncementForm = () => {
    setEditingAnnouncementId(null);
    announcementForm.reset();
  };

  const submitAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAnnouncementId) {
      announcementForm.patch(`/admin/announcements/${editingAnnouncementId}`, {
        preserveScroll: true,
        onSuccess: () => resetAnnouncementForm(),
      });
    } else {
      announcementForm.post('/admin/announcements', {
        preserveScroll: true,
        onSuccess: () => resetAnnouncementForm(),
      });
    }
  };

  const pendingDepositsCount = deposits.filter((d) => d.status === 'pending').length;
  const pendingManualCount = manualOrders.filter((o) =>
    ['Pending', 'Processing', 'In progress'].includes(o.status)
  ).length;
  const pendingFeedbackCount = feedbacks.filter((f) => !f.is_approved).length;

  return (
    <AppShell>
      <Head title={t.admin.title} />

      <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {t.admin.title}
          </h1>
          <p className="mt-1 text-sm text-slate-400">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <details className="relative">
            <summary className="cursor-pointer rounded-lg border border-white/10 px-3 py-2 text-xs">
              {locale === 'vi' ? 'Cài đặt danh mục' : 'Category settings'}
            </summary>
            <div className="absolute right-0 z-20 grid w-56 gap-2 rounded-xl border border-white/10 bg-[#111113] p-2 shadow-lg">
              <button type="button" className="p-2 text-left text-sm" onClick={event => {
                event.currentTarget.closest('details')?.removeAttribute('open');
                setActiveTab('categories');
              }}>{locale === 'vi' ? 'Quản lý danh mục' : 'Manage categories'}</button>
          <button
            type="button"
            onClick={handleRemapCategories}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111113] px-3 py-2 text-xs font-medium text-[#C8CDD6] hover:border-white/10 hover:bg-blue-500/10 disabled:opacity-50"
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? t.admin.syncing : t.admin.syncServices}</span>
          </button>
        </div>
      </div>

      <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button type="button" onClick={() => setActiveTab('manual_orders')} className="flex min-h-24 items-center justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-4 text-left transition-all duration-150 hover:border-white/[0.16] active:scale-[0.97]">
          <div><div className="text-xs font-medium text-zinc-500">Đơn thủ công chờ xử lý</div><div className="mt-2 text-2xl font-bold tabular-nums text-zinc-100">{pendingManualCount}</div></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400/10 text-amber-300"><Check className="h-5 w-5" /></span>
        </button>
        <button type="button" onClick={() => setActiveTab('deposits')} className="flex min-h-24 items-center justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-4 text-left transition-all duration-150 hover:border-white/[0.16] active:scale-[0.97]">
          <div><div className="text-xs font-medium text-zinc-500">Nạp VietQR chờ duyệt</div><div className="mt-2 text-2xl font-bold tabular-nums text-zinc-100">{pendingDepositsCount}</div></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><Percent className="h-5 w-5" /></span>
        </button>
        <button type="button" onClick={() => { setActiveTab('services'); setShowManualCreator(true); }} className="flex min-h-24 items-center justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-4 text-left transition-all duration-150 hover:border-white/[0.16] active:scale-[0.97]">
          <div><div className="text-xs font-medium text-zinc-500">Dịch vụ riêng</div><div className="mt-2 text-sm font-semibold text-zinc-100">+ Thêm dịch vụ</div></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600/15 text-blue-400"><Plus className="h-5 w-5" /></span>
        </button>
        <button type="button" onClick={handleSyncServices} disabled={syncing} className="flex min-h-24 items-center justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-4 text-left transition-all duration-150 hover:border-white/[0.16] active:scale-[0.97] disabled:opacity-50">
          <div><div className="text-xs font-medium text-zinc-500">Nhà cung cấp API</div><div className="mt-2 text-sm font-semibold text-zinc-100">{syncing ? 'Đang đồng bộ…' : 'Đồng bộ ngay'}</div></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-800 text-zinc-300"><RefreshCw className={`h-5 w-5 ${syncing ? 'animate-spin' : ''}`} /></span>
        </button>
      </section>

      {/* Provider Strip */}
      {providers.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <button type="button" key={provider.id}
              aria-pressed={source === String(provider.id)}
              onClick={() => chooseSource(String(provider.id))}
              className="supplier flex items-center justify-between rounded-xl border border-white/10 bg-[#111113] px-4 py-3 text-left"
            >
              <div>
                <div className="text-sm font-semibold text-white">{provider.name}</div>
                <div className="font-mono text-xs text-slate-400">
                  1 USD = {formatVnd(provider.usd_to_vnd_rate)} · Sync:{' '}
                  {formatDateTime(provider.last_synced_at)}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-base font-semibold tabular-nums text-emerald-400">
                  {provider.balance !== null ? `$${Number(provider.balance).toFixed(2)}` : '—'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {provider.is_active ? 'Active' : 'Inactive'}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-1 border-b border-white/10">
        {[
          { id: 'services' as AdminTab, label: `Dịch vụ & Giá (${services.total})`, badge: 0 },
          { id: 'manual_orders' as AdminTab, label: 'Đơn thủ công', badge: pendingManualCount },
          { id: 'deposits' as AdminTab, label: 'Duyệt nạp VietQR', badge: pendingDepositsCount },
          { id: 'providers' as AdminTab, label: `Nhà cung cấp API (${providers.length})`, badge: 0 },
          { id: 'announcements' as AdminTab, label: `Thông báo Popup (${announcements.length})`, badge: 0 },
          { id: 'feedbacks' as AdminTab, label: 'Đánh giá', badge: pendingFeedbackCount },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                active
                  ? 'border-blue-600 text-white'
                  : 'border-transparent text-slate-400 hover:text-[#C8CDD6]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SERVICES & BULK MARKUP & MANUAL CREATOR */}
      {activeTab === 'services' && (
        <section className="space-y-4">
          {/* Bulk Markup + Create Manual Toolbar */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <form
              onSubmit={handleBulkMarkup}
              className="lg:col-span-8 flex flex-wrap items-end gap-3 rounded-xl border border-white/10 bg-[#111113] p-3.5"
            >
              <label className="grid gap-1 text-xs">
                {locale === 'vi' ? 'Nhà cung cấp' : 'Provider'}
                <select className="rounded-xl border border-white/10 p-2" value={bulkForm.data.provider_id}
                  onChange={e => bulkForm.setData('provider_id', e.target.value)}>
                  <option value="">{locale === 'vi' ? 'Tất cả nguồn API' : 'All API providers'}</option>
                  {providerOptions}
                </select>
                {bulkForm.errors.provider_id}
              </label>
              <div className="min-w-[200px] flex-1">
                <label className="block text-[11px] font-medium text-slate-400">
                  Áp dụng lãi % hàng loạt theo danh mục
                </label>
                <select
                  value={bulkForm.data.category_id}
                  onChange={(e) => bulkForm.setData('category_id', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white focus:border-blue-400 focus:outline-none"
                >
                  {categories.map((parent) => (
                    <optgroup key={parent.id} label={parent.name_vi}>
                      <option value={parent.id}>
                        [Toàn bộ nhóm] {parent.name_vi} ({parent.services_count})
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
                <label className="block text-[11px] font-medium text-slate-400">Lãi (%)</label>
                <input
                  type="number"
                  min="0"
                  max="10000"
                  step="1"
                  required
                  value={bulkForm.data.markup_percent}
                  onChange={(e) => bulkForm.setData('markup_percent', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 font-mono text-xs text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-1.5 pb-1.5 text-xs text-slate-400">
                <input
                  type="checkbox"
                  checked={bulkForm.data.clear_fixed}
                  onChange={(e) => bulkForm.setData('clear_fixed', e.target.checked)}
                  className="rounded-xl border-white/10 bg-[#111113]"
                />
                Xóa giá cố định
              </label>

              <button
                type="submit"
                disabled={bulkForm.processing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500/10"
              >
                <Percent className="h-3.5 w-3.5 text-emerald-400" />
                Áp dụng hàng loạt
              </button>
            </form>

            <div className="lg:col-span-4 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowManualCreator((prev) => !prev)}
                className="inline-flex w-full lg:w-auto items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-400/10 px-4 py-2.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-400/15"
              >
                <Plus className="h-4 w-4" />
                Tạo dịch vụ thủ công (Mở khóa FB...)
              </button>
            </div>
          </div>

          {showManualCreator && (
            <form
              onSubmit={handleCreateManualService}
              className="rounded-xl border border-white/10 bg-[#111113] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Thêm dịch vụ thủ công (provider_id = null)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowManualCreator(false)}
                  className="text-xs text-slate-400 hover:text-[#C8CDD6]"
                >
                  Đóng
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-xs text-slate-400">Danh mục 2 cấp</label>
                  <select
                    required
                    value={manualServiceForm.data.category_id}
                    onChange={(e) => manualServiceForm.setData('category_id', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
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
                  <label className="block text-xs text-slate-400">Tên tiếng Việt</label>
                  <input
                    type="text"
                    required
                    value={manualServiceForm.data.display_name_vi}
                    onChange={(e) => manualServiceForm.setData('display_name_vi', e.target.value)}
                    placeholder="Mở khóa Facebook 956 / 282..."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400">Tên tiếng Anh (EN)</label>
                  <input
                    type="text"
                    required
                    value={manualServiceForm.data.raw_name}
                    onChange={(e) => manualServiceForm.setData('raw_name', e.target.value)}
                    placeholder="Facebook Account Recovery..."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs text-slate-400">Giá (VND) · {Number(manualServiceForm.data.min) === 1 && Number(manualServiceForm.data.max) === 1 ? 'trọn gói' : 'nhập tổng giá của 1.000 gói'}</label>
                    <input
                      type="number"
                      min="1000"
                      required
                      value={manualServiceForm.data.price_vnd}
                      onChange={(e) => manualServiceForm.setData('price_vnd', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2 py-1.5 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400">Min</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={manualServiceForm.data.min}
                      onChange={(e) => manualServiceForm.setData('min', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2 py-1.5 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400">Max</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={manualServiceForm.data.max}
                      onChange={(e) => manualServiceForm.setData('max', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2 py-1.5 font-mono text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-slate-400">Mô tả tiếng Việt</label>
                  <textarea
                    rows={2}
                    value={manualServiceForm.data.description_vi}
                    onChange={(e) => manualServiceForm.setData('description_vi', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400">Mô tả tiếng Anh (EN)</label>
                  <textarea
                    rows={2}
                    value={manualServiceForm.data.description_en}
                    onChange={(e) => manualServiceForm.setData('description_en', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={manualServiceForm.processing}
                  className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Lưu dịch vụ thủ công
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
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên gốc, tên Việt, mã đối tác..."
                className="w-full rounded-xl border border-white/10 bg-[#111113] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none"
              />
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={catFilter}
                onChange={(e) => {
                  setCatFilter(e.target.value);
                  applyServiceFilters(search, activeFilter, e.target.value, source);
                }}
                className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-[#C8CDD6]"
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((parent) => (
                  <option key={parent.id} value={parent.id}>
                    {parent.name_vi} ({parent.services_count})
                  </option>
                ))}
              </select>

              <select
                aria-label={locale === 'vi' ? 'Nguồn / Nhà cung cấp' : 'Source / Provider'}
                value={source} onChange={e => chooseSource(e.target.value)}
                className="rounded-xl border border-white/10 px-3 text-sm">
                <option value="">{locale === 'vi' ? 'Tất cả nguồn' : 'All sources'}</option>
                <option value="manual">{locale === 'vi' ? 'Thủ công (Manual)' : 'Manual'}</option>
                {providerOptions}
              </select>

              {[
                { key: '', label: 'Tất cả' },
                { key: '1', label: 'Đang bật' },
                { key: '0', label: 'Đang tắt' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveFilter(item.key);
                    applyServiceFilters(search, item.key, catFilter, source);
                  }}
                  className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium ${
                    activeFilter === item.key
                      ? 'border-blue-600 bg-blue-600 text-white font-semibold'
                      : 'border-white/10 bg-[#111113] text-[#C8CDD6] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111113]">
            <table className="min-w-full divide-y divide-white/10 text-left text-sm">
              <thead className="bg-[#111113] text-xs font-medium text-slate-400">
                <tr>
                  <th className="px-3 py-3">Bật/Tắt</th>
                  <th className="px-3 py-3">Mã / Tên gốc (EN)</th>
                  <th className="px-3 py-3">Tên tiếng Việt (tùy chọn)</th>
                  <th className="px-3 py-3">{locale === 'vi' ? 'Nền tảng' : 'Platform'}</th>
                  <th className="px-3 py-3 text-right">Giá gốc</th>
                  <th className="px-3 py-3 text-right">Lãi %</th>
                  <th className="px-3 py-3 text-right">Giá cố định (đ)</th>
                  <th className="px-3 py-3 text-right">Giá bán</th>
                  <th className="px-3 py-3 text-right">Lưu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {services.data.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-sm text-slate-400">
                      Không có dịch vụ khớp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  services.data.map((srv) => {
                    const draft = getServiceDraft(srv);
                    const removed = Boolean(srv.provider_removed_at);
                    const isManual = srv.service_type === 'manual';

                    return (
                      <tr key={srv.id} className="hover:bg-blue-500/[0.04]">
                        <td className="px-3 py-3 align-top">
                          <button
                            type="button"
                            disabled={removed}
                            onClick={() => {
                              const nextActive = !draft.is_active;
                              updateServiceDraft(srv, { is_active: nextActive });
                              saveService(srv, { is_active: nextActive });
                            }}
                            className={`inline-flex h-5 w-10 items-center rounded-full border transition-all duration-150 ${
                              draft.is_active
                                ? 'border-emerald-400 bg-emerald-400'
                                : 'border-white/10 bg-[#111113]'
                            } ${removed ? 'opacity-40 cursor-not-allowed' : ''}`}
                            aria-label={`Toggle service ${srv.id}`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#111113] transition-transform ${
                                draft.is_active ? 'translate-x-5' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                          {removed && (
                            <div className="mt-1 text-[10px] text-rose-400">Đối tác đã xóa</div>
                          )}
                        </td>

                        <td className="max-w-xs px-3 py-3 align-top">
                          <div className="flex items-center gap-1.5 font-mono text-xs text-[#C8CDD6]">
                            <span>#{srv.id}</span>
                            <span className="source-tag" data-tone={isManual ? 'manual' : (providers ?? []).findIndex(p => p.slug === srv.provider_slug) % 4}>
                              {isManual ? 'Manual' : srv.provider_name || srv.provider_slug || 'API'}
                            </span>
                            {!isManual && <span>ext:{srv.external_service_id}</span>}
                          </div>
                          <div className="mt-0.5 text-xs text-[#C8CDD6] leading-snug">
                            {srv.raw_name}
                          </div>
                          {srv.category && (
                            <div className="mt-0.5 text-[11px] text-slate-400">{decodeCategory(srv.category)}</div>
                          )}
                        </td>

                        <td className="px-3 py-3 align-top">
                          <input
                            type="text"
                            value={draft.display_name_vi}
                            onChange={(e) =>
                              updateServiceDraft(srv, { display_name_vi: e.target.value })
                            }
                            placeholder="Để trống = dùng tên gốc..."
                            className="w-52 rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none"
                          />
                        </td>

                        <td className="px-3 py-3 align-top">
                          <span className="inline-block rounded-md border border-white/10 px-2 py-1 text-xs font-medium text-zinc-300">
                            {isManual ? 'Manual' : srv.platform || srv.category_label?.split(' / ')[0] || '—'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-right align-top font-mono text-xs tabular-nums text-slate-400">
                          {isManual ? 'Manual' : `$${Number(srv.provider_rate_usd).toFixed(4)}`}
                        </td>

                        <td className="px-3 py-3 text-right align-top">
                          <input
                            type="number"
                            step="1"
                            min="0"
                            disabled={isManual}
                            value={draft.markup_percent}
                            onChange={(e) =>
                              updateServiceDraft(srv, { markup_percent: e.target.value })
                            }
                            className="w-16 rounded-xl border border-white/10 bg-[#111113] px-2 py-1.5 text-right font-mono text-xs text-white disabled:opacity-40 focus:border-blue-400 focus:outline-none"
                          />
                        </td>

                        <td className="px-3 py-3 text-right align-top">
                          <input
                            type="number"
                            step="100"
                            min="0"
                            value={draft.fixed_price_vnd}
                            onChange={(e) =>
                              updateServiceDraft(srv, { fixed_price_vnd: e.target.value })
                            }
                            placeholder="Tự động"
                            className="w-24 rounded-xl border border-white/10 bg-[#111113] px-2 py-1.5 text-right font-mono text-xs text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none"
                          />
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-right align-top font-mono text-sm font-semibold tabular-nums text-emerald-400">
                          {rateLabel(srv, locale === 'vi')}
                        </td>

                        <td className="px-3 py-3 text-right align-top">
                          <button
                            type="button"
                            onClick={() => saveService(srv)}
                            className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-600 hover:text-white"
                          >
                            Lưu
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {services.last_page > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-400">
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
                        ? 'border-blue-600 bg-blue-600 text-white font-semibold'
                        : 'border-white/10 bg-[#111113] text-[#C8CDD6] disabled:opacity-40'
                    }`}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: 2-LEVEL CATEGORIES CRUD */}
      {activeTab === 'categories' && (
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
            className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#111113] p-4 sm:grid-cols-5 sm:items-end"
          >
            <div>
              <label className="block text-xs text-slate-400">Danh mục cha (trống = Cấp 1)</label>
              <select
                value={newCategoryForm.data.parent_id ?? ''}
                onChange={(e) => newCategoryForm.setData('parent_id', e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              >
                <option value="">-- Tạo danh mục Cấp 1 --</option>
                {categories.map((p) => (
                  <option key={p.id} value={p.id}>
                    Con của: {p.name_vi}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400">Tên tiếng Việt</label>
              <input
                type="text"
                required
                value={newCategoryForm.data.name_vi}
                onChange={(e) => newCategoryForm.setData('name_vi', e.target.value)}
                placeholder="VD: Buff Follow"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400">Tên tiếng Anh</label>
              <input
                type="text"
                required
                value={newCategoryForm.data.name_en}
                onChange={(e) => newCategoryForm.setData('name_en', e.target.value)}
                placeholder="VD: Followers"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400">Thứ tự</label>
              <input
                type="number"
                value={newCategoryForm.data.sort_order}
                onChange={(e) => newCategoryForm.setData('sort_order', e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 font-mono text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={newCategoryForm.processing}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Thêm danh mục
            </button>
          </form>

          <div className="space-y-3">
            {categories.map((parent) => {
              const pDraft = getCategoryDraft(parent);
              return (
                <div key={parent.id} className="rounded-xl border border-white/10 bg-[#111113]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#111113]/80 px-4 py-3">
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
                        className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs font-semibold text-white"
                      />
                      <input
                        type="text"
                        value={pDraft.name_en}
                        onChange={(e) => updateCategoryDraft(parent, { name_en: e.target.value })}
                        className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs text-[#C8CDD6]"
                      />
                      <input
                        type="number"
                        value={pDraft.sort_order}
                        onChange={(e) =>
                          updateCategoryDraft(parent, { sort_order: e.target.value })
                        }
                        className="w-16 rounded-xl border border-white/10 bg-[#111113] px-2 py-1 text-right font-mono text-xs text-[#C8CDD6]"
                      />
                      <span className="font-mono text-xs text-slate-400">
                        ({parent.services_count} dv)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveCategory(parent)}
                        className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs text-[#C8CDD6] hover:bg-blue-600 hover:text-white"
                      >
                        Lưu
                      </button>
                      <button
                        type="button"
                        onClick={() => router.delete(`/admin/categories/${parent.id}`, { preserveScroll: true })}
                        className="rounded-xl border border-rose-500/30 px-2 py-1 text-xs text-rose-400 hover:bg-rose-400/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {parent.children && parent.children.length > 0 && (
                    <div className="divide-y divide-white/10">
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
                                onChange={(e) =>
                                  updateCategoryDraft(sub, { name_vi: e.target.value })
                                }
                                className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs text-white"
                              />
                              <input
                                type="text"
                                value={sDraft.name_en}
                                onChange={(e) =>
                                  updateCategoryDraft(sub, { name_en: e.target.value })
                                }
                                className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs text-slate-400"
                              />
                              <input
                                type="number"
                                value={sDraft.sort_order}
                                onChange={(e) =>
                                  updateCategoryDraft(sub, { sort_order: e.target.value })
                                }
                                className="w-16 rounded-xl border border-white/10 bg-[#111113] px-2 py-1 text-right font-mono text-xs text-slate-400"
                              />
                              <span className="font-mono text-xs text-slate-400">
                                ({sub.services_count} dv)
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => saveCategory(sub)}
                                className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs text-[#C8CDD6] hover:bg-blue-600 hover:text-white"
                              >
                                Lưu
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  router.delete(`/admin/categories/${sub.id}`, {
                                    preserveScroll: true,
                                  })
                                }
                                className="rounded-xl border border-rose-500/30 px-2 py-1 text-xs text-rose-400 hover:bg-rose-400/10"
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
      )}

      {/* TAB 3: MANUAL ORDERS QUEUE */}
      {activeTab === 'manual_orders' && (
        <section className="overflow-x-auto rounded-xl border border-white/10 bg-[#111113]">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-[#111113] text-xs font-medium text-slate-400">
              <tr>
                <th className="px-4 py-3">Đơn / Khách</th>
                <th className="px-4 py-3">Dịch vụ & Link / UID</th>
                <th className="px-4 py-3 text-right">Đã thu</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Ghi chú phản hồi (Admin)</th>
                <th className="px-4 py-3 text-right">Cập nhật</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {manualOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                    Chưa có đơn hàng thủ công nào.
                  </td>
                </tr>
              ) : (
                manualOrders.map((order) => {
                  const draft = getManualOrderDraft(order);
                  return (
                    <tr key={order.id} className="hover:bg-blue-500/[0.04]">
                      <td className="px-4 py-3 align-top">
                        <div className="font-mono text-xs font-semibold text-white">
                          #{order.id}
                        </div>
                        <div className="text-xs font-medium text-[#C8CDD6]">{order.user_name}</div>
                        <div className="text-[11px] text-slate-400">{order.user_email}</div>
                      </td>
                      <td className="max-w-xs px-4 py-3 align-top">
                        <div className="text-xs font-semibold text-emerald-400">
                          {order.service_name}
                        </div>
                        <div className="mt-1 font-mono text-xs text-[#C8CDD6] break-all">
                          {order.link}
                        </div>
                        {order.customer_note && (
                          <div className="mt-1 rounded-xl border border-white/10 bg-[#111113] p-2 text-xs text-[#C8CDD6]">
                            {order.customer_note}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right align-top font-mono text-xs font-semibold text-white">
                        {formatVnd(order.total_charge_vnd)}
                        {order.refunded_vnd > 0 && (
                          <div className="text-[11px] text-emerald-400">
                            Đã hoàn {formatVnd(order.refunded_vnd)}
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
                          className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="Pending">Pending (Chờ xử lý)</option>
                          <option value="Processing">Processing (Đang kiểm tra)</option>
                          <option value="In progress">In progress (Đang xử lý)</option>
                          <option value="Completed">Completed (Hoàn thành)</option>
                          <option value="Canceled">Canceled (Hủy & Hoàn tiền)</option>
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
                          placeholder="Nhập ghi chú gửi khách..."
                          className="w-56 rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                        />
                      </td>
                      <td className="px-4 py-3 text-right align-top">
                        <button
                          type="button"
                          onClick={() =>
                            router.patch(`/admin/manual-orders/${order.id}`, {
                              status: draft.status,
                              admin_note: draft.admin_note,
                            }, {
                              preserveScroll: true,
                            })
                          }
                          className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Cập nhật
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* TAB 4: VIETQR DEPOSITS */}
      {activeTab === 'deposits' && (
        <section className="overflow-x-auto rounded-xl border border-white/10 bg-[#111113]">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-[#111113] text-xs font-medium text-slate-400">
              <tr>
                <th className="px-4 py-3">Mã nội dung</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3 text-right">Số tiền nạp</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3 text-right">Xử lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                    Chưa có lệnh nạp VietQR nào.
                  </td>
                </tr>
              ) : (
                deposits.map((dep) => {
                  const badge = getStatusStyle(dep.status, locale);
                  const isPending = dep.status === 'pending';

                  return (
                    <tr key={dep.id} className="hover:bg-blue-500/[0.04]">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-white">
                        {dep.reference_code}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-white">
                          {dep.user?.name ?? '—'}
                        </div>
                        <div className="text-xs text-slate-400">{dep.user?.email ?? '—'}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-semibold tabular-nums text-emerald-400">
                        {formatVnd(dep.amount_vnd)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-xl border px-2 py-0.5 text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">
                        {formatDateTime(dep.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isPending ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                router.post(
                                  `/admin/deposits/${dep.id}/approve`,
                                  {},
                                  { preserveScroll: true }
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Duyệt nạp
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                router.post(
                                  `/admin/deposits/${dep.id}/reject`,
                                  {},
                                  { preserveScroll: true }
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-400/10"
                            >
                              <X className="h-3.5 w-3.5" />
                              Từ chối
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Đã xử lý</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* TAB 5: WELCOME POPUP ANNOUNCEMENTS CRUD */}
      {activeTab === 'providers' && (
        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.7fr)]">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold text-white">Nhà cung cấp API v2</h2>
              <p className="mt-1 text-xs text-slate-400">Khóa API luôn được ẩn và không gửi xuống trình duyệt.</p>
            </div>
            <div className="divide-y divide-white/10">
              {providers.length === 0 ? (
                <p className="p-5 text-sm text-slate-400">Chưa có nhà cung cấp.</p>
              ) : providers.map((provider) => (
                <div key={provider.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{provider.name}</div>
                    <div className="truncate text-xs text-slate-400">{provider.api_url}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {provider.slug} · {provider.currency} · {provider.has_api_key ? 'Đã lưu API key' : 'Thiếu API key'}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => editProvider(provider)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#C8CDD6]">Sửa</button>
                    <button type="button" onClick={() => router.delete(`/admin/providers/${provider.id}`, { preserveScroll: true })} className="rounded-lg border border-rose-800 px-3 py-2 text-xs text-rose-300">Xóa / Tắt</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={submitProvider} className="space-y-4 rounded-xl border border-white/10 bg-[#111113] p-5">
            <div>
              <h2 className="font-semibold text-white">{editingProviderId ? 'Cập nhật provider' : 'Thêm provider'}</h2>
              <p className="mt-1 text-xs text-slate-400">Tương thích chuẩn API v2: POST key + action.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required value={providerForm.data.name} onChange={(e) => providerForm.setData('name', e.target.value)} placeholder="Tên provider" className="rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-sm" />
              <input required value={providerForm.data.slug} onChange={(e) => providerForm.setData('slug', e.target.value)} placeholder="slug" className="rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-sm" />
            </div>
            <input required type="url" value={providerForm.data.api_url} onChange={(e) => providerForm.setData('api_url', e.target.value)} placeholder="https://provider.example/api/v2" className="w-full rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-sm" />
            <input required={!editingProviderId} type="password" value={providerForm.data.api_key} onChange={(e) => providerForm.setData('api_key', e.target.value)} placeholder={editingProviderId ? 'Để trống để giữ API key hiện tại' : 'API key'} autoComplete="new-password" className="w-full rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input required value={providerForm.data.currency} onChange={(e) => providerForm.setData('currency', e.target.value.toUpperCase())} placeholder="USD" className="rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-sm" />
              <input required type="number" min="1" step="1" value={providerForm.data.usd_to_vnd_rate} onChange={(e) => providerForm.setData('usd_to_vnd_rate', e.target.value)} placeholder="26000" className="rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 text-sm text-[#C8CDD6]"><input type="checkbox" checked={providerForm.data.is_active} onChange={(e) => providerForm.setData('is_active', e.target.checked)} /> Kích hoạt đồng bộ</label>
            {Object.keys(providerForm.errors).length > 0 && <p className="text-xs text-rose-400">{Object.values(providerForm.errors)[0]}</p>}
            <div className="flex gap-2">
              <button disabled={providerForm.processing} className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{editingProviderId ? 'Lưu thay đổi' : 'Thêm provider'}</button>
              {editingProviderId && <button type="button" onClick={resetProviderForm} className="rounded-lg border border-white/10 px-4 py-2 text-sm">Hủy</button>}
            </div>
          </form>
        </section>
      )}

      {activeTab === 'announcements' && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={submitAnnouncement}
            className="lg:col-span-5 rounded-xl border border-white/10 bg-[#111113] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                {editingAnnouncementId ? `Sửa thông báo #${editingAnnouncementId}` : 'Tạo Popup chào mừng'}
              </h3>
              {editingAnnouncementId && (
                <button
                  type="button"
                  onClick={resetAnnouncementForm}
                  className="text-xs text-slate-400 hover:text-[#C8CDD6]"
                >
                  Hủy sửa
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs text-slate-400">Tiêu đề (VI)</label>
              <input
                type="text"
                required
                value={announcementForm.data.title_vi}
                onChange={(e) => announcementForm.setData('title_vi', e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400">Tiêu đề (EN - tùy chọn)</label>
              <input
                type="text"
                value={announcementForm.data.title_en}
                onChange={(e) => announcementForm.setData('title_en', e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400">Nội dung (VI)</label>
              <textarea
                rows={3}
                required
                value={announcementForm.data.content_vi}
                onChange={(e) => announcementForm.setData('content_vi', e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400">Nội dung (EN - tùy chọn)</label>
              <textarea
                rows={2}
                value={announcementForm.data.content_en}
                onChange={(e) => announcementForm.setData('content_en', e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400">Link ảnh banner (tùy chọn)</label>
              <input
                type="url"
                value={announcementForm.data.image_url}
                onChange={(e) => announcementForm.setData('image_url', e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400">Chữ trên nút CTA</label>
                <input
                  type="text"
                  value={announcementForm.data.button_text}
                  onChange={(e) => announcementForm.setData('button_text', e.target.value)}
                  placeholder="Xem ngay"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400">Đường dẫn nút CTA</label>
                <input
                  type="text"
                  value={announcementForm.data.button_url}
                  onChange={(e) => announcementForm.setData('button_url', e.target.value)}
                  placeholder="#order-desk"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400">Bắt đầu hiển thị</label>
                <input
                  type="datetime-local"
                  value={announcementForm.data.starts_at}
                  onChange={(e) => announcementForm.setData('starts_at', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400">Kết thúc hiển thị</label>
                <input
                  type="datetime-local"
                  value={announcementForm.data.ends_at}
                  onChange={(e) => announcementForm.setData('ends_at', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#111113] px-2 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#C8CDD6]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={announcementForm.data.is_active}
                  onChange={(e) => announcementForm.setData('is_active', e.target.checked)}
                />
                Đang bật
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={announcementForm.data.show_once_per_session}
                  onChange={(e) =>
                    announcementForm.setData('show_once_per_session', e.target.checked)
                  }
                />
                1 lần / phiên truy cập
              </label>
            </div>

            <button
              type="submit"
              disabled={announcementForm.processing}
              className="w-full rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {editingAnnouncementId ? 'Cập nhật Popup' : 'Tạo Popup mới'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {announcements.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#111113] p-6 text-sm text-slate-400">
                Chưa có thông báo popup nào.
              </div>
            ) : (
              announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-xl border border-white/10 bg-[#111113] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-xl border px-2 py-0.5 text-[11px] font-medium ${
                            ann.is_active
                              ? 'border-emerald-500/30 bg-emerald-400/10 text-emerald-400'
                              : 'border-white/10 bg-[#111113] text-slate-400'
                          }`}
                        >
                          {ann.is_active ? 'Đang bật' : 'Đang tắt'}
                        </span>
                        <h4 className="text-sm font-semibold text-white">{ann.title_vi}</h4>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-xs text-slate-400">
                        {ann.content_vi}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          router.patch(
                            `/admin/announcements/${ann.id}`,
                            { is_active: !ann.is_active },
                            { preserveScroll: true }
                          )
                        }
                        className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs text-[#C8CDD6] hover:bg-blue-500/10"
                      >
                        {ann.is_active ? 'Tắt' : 'Bật'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditAnnouncement(ann)}
                        className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs text-[#C8CDD6] hover:bg-blue-500/10"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          router.delete(`/admin/announcements/${ann.id}`, {
                            preserveScroll: true,
                          })
                        }
                        className="rounded-xl border border-rose-500/30 px-2 py-1 text-xs text-rose-400 hover:bg-rose-400/10"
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
      )}

      {/* TAB 6: FEEDBACK MODERATION */}
      {activeTab === 'feedbacks' && (
        <section className="overflow-x-auto rounded-xl border border-white/10 bg-[#111113]">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-[#111113] text-xs font-medium text-slate-400">
              <tr>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Đánh giá</th>
                <th className="px-4 py-3">Nội dung</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {feedbacks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                    Chưa có đánh giá nào từ khách hàng.
                  </td>
                </tr>
              ) : (
                feedbacks.map((fb) => (
                  <tr key={fb.id} className="hover:bg-blue-500/[0.04]">
                    <td className="px-4 py-3 align-top">
                      <div className="text-xs font-semibold text-white">{fb.user_name}</div>
                      <div className="text-[11px] text-slate-400">{fb.user_email}</div>
                      {fb.order_id && (
                        <div className="font-mono text-[11px] text-slate-400">
                          Đơn #{fb.order_id}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < fb.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="max-w-md px-4 py-3 align-top text-xs text-[#C8CDD6]">
                      {fb.comment}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-flex rounded-xl border px-2 py-0.5 text-xs font-medium ${
                          fb.is_approved
                            ? 'border-emerald-500/30 bg-emerald-400/10 text-emerald-400'
                            : 'border-white/10 bg-[#111113] text-slate-400'
                        }`}
                      >
                        {fb.is_approved ? 'Đang hiển thị' : 'Chờ duyệt'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            router.patch(
                              `/admin/feedbacks/${fb.id}`,
                              { is_approved: !fb.is_approved },
                              { preserveScroll: true }
                            )
                          }
                          className="rounded-xl border border-white/10 bg-[#111113] px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-600 hover:text-white"
                        >
                          {fb.is_approved ? 'Ẩn' : 'Duyệt hiển thị'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            router.delete(`/admin/feedbacks/${fb.id}`, { preserveScroll: true })
                          }
                          className="rounded-xl border border-rose-500/30 px-2 py-1 text-xs text-rose-400 hover:bg-rose-400/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}
    </AppShell>
  );
}
