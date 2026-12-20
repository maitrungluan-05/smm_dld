import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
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

function decodeCategory(value: string) {
  if (!value.includes('&')) return value;
  const decoder = document.createElement('textarea');
  decoder.innerHTML = value.replace(/</g, '&lt;');
  return decoder.value;
}

export interface AdminDashboardProps {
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

export type AdminTab =
  'services' | 'categories' | 'manual_orders' | 'deposits' | 'providers' | 'announcements' | 'feedbacks';

export function useAdminDashboard({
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
  const [source, setSource] = useState(
    String(filters.provider_id || (filters.service_type === 'manual' ? 'manual' : '')),
  );
  const [syncing, setSyncing] = useState(false);
  const [showManualCreator, setShowManualCreator] = useState(false);
  const [editingProviderId, setEditingProviderId] = useState<number | null>(null);

  const [serviceDrafts, setServiceDrafts] = useState<Record<number, ServiceRowDraft>>({});
  const [categoryDrafts, setCategoryDrafts] = useState<Record<number, CategoryDraft>>({});
  const [manualOrderDrafts, setManualOrderDrafts] = useState<Record<number, ManualOrderDraft>>({});

  // Bulk markup state
  const providerOptions = (providers ?? []).map((p) => (
    <option key={p.id} value={p.id}>
      {p.name}
    </option>
  ));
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
    name: '',
    slug: '',
    api_url: '',
    api_key: '',
    currency: 'USD',
    usd_to_vnd_rate: '26000',
    is_active: true,
  });

  const editProvider = (provider: ProviderSummary) => {
    setEditingProviderId(provider.id);
    providerForm.setData({
      name: provider.name,
      slug: provider.slug,
      api_url: provider.api_url,
      api_key: '',
      currency: provider.currency,
      usd_to_vnd_rate: String(provider.usd_to_vnd_rate),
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
        fixed_price_vnd: draft.fixed_price_vnd.trim() !== '' ? Number(draft.fixed_price_vnd) : null,
      },
      { preserveScroll: true },
    );
  };

  const applyServiceFilters = (nextSearch: string, nextActive: string, nextCat: string, nextType: string) => {
    router.get(
      '/admin',
      {
        search: nextSearch.trim(),
        active: nextActive,
        category_id: nextCat,
        service_type: nextType === 'manual' ? 'manual' : '',
        provider_id: nextType === 'manual' ? '' : nextType,
      },
      { preserveState: true, replace: true },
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
      },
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
      },
    );
  };

  const handleBulkMarkup = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !bulkForm.data.provider_id &&
      !window.confirm(
        locale === 'vi'
          ? 'Áp dụng cho tất cả nhà cung cấp API trong danh mục?'
          : 'Apply to all API providers in this category?',
      )
    )
      return;
    bulkForm.post('/admin/services/bulk-markup', {
      preserveScroll: true,
      onSuccess: () => setServiceDrafts({}),
    });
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
      { preserveScroll: true },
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
    ['Pending', 'Processing', 'In progress'].includes(o.status),
  ).length;
  const pendingFeedbackCount = feedbacks.filter((f) => !f.is_approved).length;
  const tr = (vi: string, en: string) => (locale === 'vi' ? vi : en);
  return {
    services,
    categories,
    providers,
    locale,
    tr,
    decodeCategory,
    t,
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
    newCategoryForm,
    getCategoryDraft,
    updateCategoryDraft,
    saveCategory,
    manualOrders,
    setManualOrderDrafts,
    getManualOrderDraft,
    deposits,
    editingProviderId,
    providerForm,
    editProvider,
    resetProviderForm,
    submitProvider,
    announcements,
    editingAnnouncementId,
    announcementForm,
    startEditAnnouncement,
    resetAnnouncementForm,
    submitAnnouncement,
    feedbacks,
    activeTab,
    setActiveTab,
    syncing,
    handleSyncServices,
    handleRemapCategories,
    pendingDepositsCount,
    pendingManualCount,
    pendingFeedbackCount,
  };
}

export type AdminState = ReturnType<typeof useAdminDashboard>;
