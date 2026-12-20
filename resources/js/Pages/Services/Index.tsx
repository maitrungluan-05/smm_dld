import { CustomerBanner } from '@/components/shared/CustomerBanner';
import { ListState } from '@/components/shared/RequestState';
import EmptyState from '@/components/shared/EmptyState';
import React, { useMemo, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ShieldCheck, Star, RotateCcw, XCircle } from 'lucide-react';
import CustomerLayout from '@/Layouts/CustomerLayout';
import { Count, CountUp, FadeIn, PressButton } from '@/components/Motion';
import {
  DetailFade,
  OrderCatalog,
  PlatformGrid,
  buildCatalog,
  filterCatalog,
} from '@/components/shared/OrderCatalog';
import { platformOf, type PlatformKey } from '@/components/shared/PlatformChip';
import { rateLabel } from '@/utils/serviceRate';
import LandingBoundary from '@/components/landing/LandingBoundary';
import { useTranslations } from '@/i18n/translations';
import type { FeedbackItem, ParentCategoryGroup, ServiceItem, SharedPageProps } from '@/types/smm';
import { formatDateTime, formatNumber } from '@/utils/format';

const examples: Record<string, string> = {
  facebook: 'https://www.facebook.com/username',
  instagram: 'https://www.instagram.com/username/',
  tiktok: 'https://www.tiktok.com/@username/video/...',
  youtube: 'https://www.youtube.com/watch?v=...',
  telegram: 'https://t.me/username',
  discord: 'https://discord.gg/...',
  shopee: 'https://shopee.vn/...',
  zalo: 'https://zalo.me/...',
  threads: 'https://www.threads.net/@username',
  kick: 'https://kick.com/username',
  google: 'https://maps.app.goo.gl/...',
  spotify: 'https://open.spotify.com/track/...',
  traffic: 'https://example.com/',
};

function targetPlaceholder(service: ServiceItem | null, vi: boolean, parentSlug = '') {
  const key = platformOf(service?.platform ?? '') ?? platformOf(parentSlug);
  const example = key ? examples[key] : vi ? 'Dán liên kết tại đây' : 'Paste the target link';
  return service?.service_type === 'manual' ? example + (vi ? ' hoặc UID' : ' or UID') : example;
}

const AgencyHome = React.lazy(() => import('./AgencyHome'));
const WebBot = React.lazy(() => import('@/components/shared/WebBot'));
const ManualPackages = React.lazy(() => import('@/components/shared/ManualPackages'));
const ManualHistory = React.lazy(() =>
  import('@/components/shared/ManualTimeline').then((m) => ({ default: m.ManualHistory })),
);

interface ServicesPageProps {
  catalogTree: ParentCategoryGroup[];
  manualServices: ServiceItem[];
  approvedFeedbacks: FeedbackItem[];
  userOrderOptions: Array<{ id: number; label: string }>;
  stats: {
    active_services: number;
    active_categories: number;
    completed_orders: number;
  };
}

export default function ServicesIndex({
  catalogTree = [],
  manualServices,
  approvedFeedbacks = [],
  userOrderOptions = [],
  stats = { active_services: 0, active_categories: 0, completed_orders: 0 },
}: ServicesPageProps) {
  const page = usePage<SharedPageProps>();
  const { auth, locale } = page.props;
  const isOrderPage = page.url.startsWith('/order');
  const t = useTranslations(locale);

  const view = new URL(page.url, window.location.origin).searchParams.get('view');
  const manualView = view === 'manual';
  const reviews = view === 'feedback';
  const [platformChoice, setSelectedPlatformKey] = useState<PlatformKey>('all');
  const selectedPlatformKey = manualView ? 'all' : platformChoice;
  const title = manualView
    ? locale === 'vi'
      ? 'Dịch vụ thủ công'
      : 'Manual services'
    : reviews
      ? t.feedback.title
      : view === 'web'
        ? 'Web & Bot'
        : t.desk.title;
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showDripFeed, setShowDripFeed] = useState<boolean>(false);

  const serviceName = (srv: ServiceItem) =>
    (locale === 'en' ? srv.name_en || srv.name_vi : srv.name_vi).replace(/\bshoppe\b/gi, 'Shopee');
  const serviceDesc = (srv: ServiceItem) =>
    locale === 'en' ? srv.description_en || srv.description_vi : srv.description_vi || srv.description_en;
  const catalog = useMemo(() => {
    if (manualView && manualServices?.length) {
      const manual = { id: -1, slug: 'manual', name_vi: 'Thủ công', name_en: 'Manual' };
      return buildCatalog(
        [
          {
            ...manual,
            count: manualServices.length,
            subcategories: [{ ...manual, services: manualServices }],
          },
        ],
        locale,
        true,
      );
    }
    return buildCatalog(
      isOrderPage && !reviews && view !== 'web' ? (catalogTree ?? []) : [],
      locale,
      manualView,
    );
  }, [catalogTree, manualServices, locale, manualView, isOrderPage, reviews, view]);
  const groups = useMemo(
    () => filterCatalog(catalog.groups, selectedPlatformKey, searchTerm),
    [catalog.groups, selectedPlatformKey, searchTerm],
  );

  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(() => {
    const requested = new URL(page.url, window.location.origin).searchParams.get('service');
    return requested ? Number(requested) : null;
  });
  const selectedEntry = useMemo(() => {
    for (const group of groups) {
      const found = group.entries.find((entry) => entry.item.id === selectedServiceId);
      if (found) return found;
    }
    return groups[0]?.entries[0];
  }, [groups, selectedServiceId]);
  const selectedService = selectedEntry?.item ?? null;

  const choosePlatform = (key: PlatformKey) => {
    const matches = filterCatalog(catalog.groups, key, '');
    const first = matches[0]?.entries[0]?.item;
    if (
      first &&
      !matches.some((group) => group.entries.some(({ item }) => item.id === selectedService?.id))
    ) {
      handleSelectService(first);
    }
    setSelectedPlatformKey(key);
    setSearchTerm('');
  };

  const isSelectedManual = selectedService?.service_type === 'manual';
  const isFlatManualPackage = isSelectedManual && selectedService?.min === 1 && selectedService?.max === 1;

  const orderForm = useForm<{
    service_id: number | string;
    link: string;
    quantity: number;
    runs: string | number | null;
    interval: string | number | null;
    customer_note: string | null;
  }>({
    service_id: selectedService?.id ?? '',
    link: '',
    quantity: selectedService?.min ?? 100,
    runs: '',
    interval: '',
    customer_note: '',
  });

  const feedbackForm = useForm<{
    rating: number;
    order_id: string | number | null;
    comment: string;
  }>({
    rating: 5,
    order_id: '',
    comment: '',
  });

  const handleSelectService = (service: ServiceItem) => {
    setSelectedServiceId(service.id);
    orderForm.setData((prev) => ({
      ...prev,
      service_id: service.id,
      quantity: Math.max(service.min, Math.min(service.max, Number(prev.quantity) || service.min)),
    }));
  };

  const estimatedBillableQty = useMemo(() => {
    const qty = Math.max(0, Number(orderForm.data.quantity) || 0);
    const runs =
      !isSelectedManual && showDripFeed && Number(orderForm.data.runs) > 0 ? Number(orderForm.data.runs) : 1;
    return qty * runs;
  }, [orderForm.data.quantity, orderForm.data.runs, showDripFeed, isSelectedManual]);

  const estimatedChargeVnd = useMemo(() => {
    if (!selectedService) return 0;
    if (isFlatManualPackage) {
      return Math.round(estimatedBillableQty * selectedService.price_vnd);
    }
    return Math.round((estimatedBillableQty / 1000) * selectedService.price_vnd);
  }, [selectedService, estimatedBillableQty, isFlatManualPackage]);

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    orderForm.transform((data) => ({
      service_id: selectedService.id,
      link: data.link.trim(),
      quantity: Number(data.quantity),
      runs: !isSelectedManual && showDripFeed && data.runs !== '' ? Number(data.runs) : null,
      interval: !isSelectedManual && showDripFeed && data.interval !== '' ? Number(data.interval) : null,
      customer_note: (data.customer_note ?? '').trim() || null,
    }));

    orderForm.post('/orders', {
      preserveScroll: true,
      onSuccess: () => {
        orderForm.setData((prev) => ({ ...prev, link: '', customer_note: '' }));
      },
    });
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    feedbackForm.transform((data) => ({
      rating: Number(data.rating),
      order_id: data.order_id ? Number(data.order_id) : null,
      comment: data.comment.trim(),
    }));
    feedbackForm.post('/feedbacks', {
      preserveScroll: true,
      onSuccess: () => {
        feedbackForm.reset('comment', 'order_id');
      },
    });
  };

  const insufficientBalance = Boolean(auth.user) && estimatedChargeVnd > Number(auth.user?.balance_vnd ?? 0);

  if (!isOrderPage) {
    return (
      <LandingBoundary locale={locale}>
        <AgencyHome approvedFeedbacks={approvedFeedbacks} catalogTree={catalogTree} />
      </LandingBoundary>
    );
  }

  return (
    <CustomerLayout>
      <Head title={title} />
      <CustomerBanner title={title}>
        {manualView ? (
          <a href="#manual-history">{locale === 'vi' ? 'Theo dõi tiến độ đơn thủ công' : 'Track manual orders'}</a>
        ) : reviews ? (
          locale === 'vi' ? 'Xem nhận xét đã duyệt hoặc chia sẻ trải nghiệm của bạn.' : 'Read published reviews or share your experience.'
        ) : view === 'web' ? (
          <a href="#quote">{locale === 'vi' ? 'Chọn dịch vụ và soạn yêu cầu báo giá' : 'Choose a service and draft a quote request'}</a>
        ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            {locale === 'vi' ? 'Xin chào' : 'Welcome'},{' '}
            {auth.user?.name ?? (locale === 'vi' ? 'Khách hàng' : 'Guest')}
          </span>
          <Link href={auth.user ? '/orders' : '/login'}>
            {locale === 'vi' ? 'Đơn hoàn tất' : 'Completed orders'} · <Count value={stats.completed_orders} />
          </Link>
        </div>
        )}
      </CustomerBanner>
      {view === 'web' ? (
        <ListState>
          <WebBot vi={locale === 'vi'} />
        </ListState>
      ) : (
        !reviews && (
          <section id="order-desk">
            <div
              className={`grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(324px,38%)] ${
                !manualView && catalog.counts.size
                  ? 'min-[1200px]:grid-cols-[196px_minmax(0,1fr)_minmax(324px,34%)]'
                  : ''
              }`}
            >
              {!manualView && catalog.counts.size > 0 && (
                <div className="min-w-0 lg:col-span-2 min-[1200px]:col-span-1">
                  <PlatformGrid
                    locale={locale}
                    counts={catalog.counts}
                    platform={selectedPlatformKey}
                    onPlatform={choosePlatform}
                  />
                </div>
              )}
              {manualView ? (
                <ListState>
                  <ManualPackages
                    items={groups.flatMap((group) => group.entries.map((entry) => entry.item))}
                    selected={selectedService?.id}
                    locale={locale}
                    query={searchTerm}
                    onQuery={setSearchTerm}
                    onSelect={handleSelectService}
                  />
                </ListState>
              ) : (
                <OrderCatalog
                  groups={groups}
                  platform={selectedPlatformKey}
                  query={searchTerm}
                  selected={selectedService?.id}
                  onPlatform={choosePlatform}
                  onQuery={setSearchTerm}
                  locale={locale}
                  onSelect={handleSelectService}
                />
              )}

              <aside id="order-details" className="min-w-0 lg:sticky lg:top-20">
                <div className="rounded-xl border border-line bg-surface p-5">
                  <div className="border-b border-line pb-4">
                    <h3 className="text-base font-semibold text-ink">{t.desk.formTitle}</h3>
                    {selectedService ? (
                      <DetailFade key={selectedService.id}>
                        <div className="text-sm font-medium text-ink">
                          #{selectedService.id} · {serviceName(selectedService)}
                        </div>
                        <div className="text-lg font-semibold tabular-nums text-accent-text">
                          {rateLabel(selectedService, locale === 'vi')}
                        </div>
                        <div className="flex flex-wrap gap-2 text-[13px]">
                          {selectedService.refill && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-1 text-accent-text">
                              <RotateCcw size={14} />
                              {t.desk.refill}
                            </span>
                          )}
                          {selectedService.cancel && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1">
                              <XCircle size={14} />
                              {t.desk.cancel}
                            </span>
                          )}
                          {selectedService.min != null && selectedService.max != null && (
                            <span className="rounded-md border border-line px-2 py-1 tabular-nums">
                              {locale === 'vi' ? 'Giới hạn' : 'Limits'} · {formatNumber(selectedService.min)}{' '}
                              – {formatNumber(selectedService.max)}
                            </span>
                          )}
                        </div>
                        {serviceDesc(selectedService) && (
                          <p className="mt-2 rounded-xl border border-line bg-surface p-2.5 text-[13px] leading-relaxed text-ink">
                            {serviceDesc(selectedService)}
                          </p>
                        )}
                      </DetailFade>
                    ) : (
                      <p className="mt-2 text-sm text-muted">{t.desk.selectHint}</p>
                    )}
                  </div>

                  <form onSubmit={handleOrderSubmit} className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="order-link" className="block text-[13px] font-medium text-ink">
                        {t.desk.linkLabel}
                      </label>
                      <input
                        id="order-link"
                        type={isSelectedManual ? 'text' : 'url'}
                        required
                        value={orderForm.data.link}
                        onChange={(e) => orderForm.setData('link', e.target.value)}
                        placeholder={targetPlaceholder(
                          selectedService,
                          locale === 'vi',
                          selectedEntry?.parentSlug,
                        )}
                        className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink   "
                      />
                      {orderForm.errors.link && (
                        <p className="mt-1 text-[13px] text-danger">{orderForm.errors.link}</p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="order-qty" className="block text-[13px] font-medium text-ink">
                          {t.desk.quantityLabel}
                        </label>
                        {selectedService && (
                          <span className=" text-[13px] tabular-nums text-muted">
                            {formatNumber(selectedService.min)} – {formatNumber(selectedService.max)}
                          </span>
                        )}
                      </div>
                      <input
                        id="order-qty"
                        type="number"
                        required
                        min={selectedService?.min ?? 1}
                        max={selectedService?.max ?? 1000000}
                        value={orderForm.data.quantity}
                        onChange={(e) => orderForm.setData('quantity', Number(e.target.value))}
                        className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2  text-sm tabular-nums text-ink  "
                      />
                      {orderForm.errors.quantity && (
                        <p className="mt-1 text-[13px] text-danger">{orderForm.errors.quantity}</p>
                      )}
                    </div>

                    {isSelectedManual ? (
                      <div>
                        <label
                          htmlFor="order-customer-note"
                          className="block text-[13px] font-medium text-ink"
                        >
                          {t.desk.customerNoteLabel}
                        </label>
                        <textarea
                          id="order-customer-note"
                          rows={3}
                          value={orderForm.data.customer_note ?? ''}
                          onChange={(e) => orderForm.setData('customer_note', e.target.value)}
                          placeholder={t.desk.customerNotePlaceholder}
                          className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink   "
                        />
                      </div>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => setShowDripFeed((prev) => !prev)}
                          className="text-[13px] font-medium text-ink hover:text-ink underline-offset-4 hover:underline"
                        >
                          {showDripFeed ? t.desk.toggleDripHide : t.desk.toggleDripShow}
                        </button>

                        {showDripFeed && (
                          <div className="mt-2.5 grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-3">
                            <div>
                              <label htmlFor="order-runs" className="block text-[13px] text-muted">
                                {t.desk.runsLabel}
                              </label>
                              <input
                                id="order-runs"
                                type="number"
                                min={1}
                                max={1000}
                                value={orderForm.data.runs ?? ''}
                                onChange={(e) => orderForm.setData('runs', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5  text-sm text-ink  "
                              />
                            </div>
                            <div>
                              <label htmlFor="order-interval" className="block text-[13px] text-muted">
                                {t.desk.intervalLabel}
                              </label>
                              <input
                                id="order-interval"
                                type="number"
                                min={1}
                                max={10080}
                                value={orderForm.data.interval ?? ''}
                                onChange={(e) => orderForm.setData('interval', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-line bg-surface px-2.5 py-1.5  text-sm text-ink  "
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-2 text-sm text-muted">
                      <div className="flex justify-between">
                        <span>{t.desk.billableQty}</span>
                        <span className=" tabular-nums text-ink">{formatNumber(estimatedBillableQty)}</span>
                      </div>
                      <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
                        <ShieldCheck className="h-3.5 w-3.5 text-ink" />
                        {t.desk.priceGuarantee}
                      </p>
                    </div>

                    {((orderForm.errors as Record<string, string | undefined>).balance ||
                      orderForm.errors.service_id) && (
                      <div className="rounded-xl border border-danger-soft bg-danger-soft px-3 py-2 text-[13px] text-danger">
                        {(orderForm.errors as Record<string, string | undefined>).balance ||
                          orderForm.errors.service_id}
                      </div>
                    )}

                    <div className="checkout">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between lg:mb-3">
                        <span className="text-[13px] text-muted">{t.desk.totalPay}</span>
                        <strong className="text-xl tabular-nums sm:text-3xl">
                          <CountUp value={estimatedChargeVnd} suffix="đ" />
                        </strong>
                      </div>
                      {auth.user ? (
                        insufficientBalance ? (
                          <Link href="/deposit" className="primary w-full disabled:opacity-50">
                            {t.desk.insufficientBalance} · VietQR
                          </Link>
                        ) : (
                          <PressButton
                            type="submit"
                            disabled={!selectedService || orderForm.processing}
                            className="primary w-full disabled:opacity-50"
                          >
                            {orderForm.processing
                              ? t.desk.submittingOrder
                              : locale === 'vi'
                                ? 'Đặt đơn'
                                : 'Place order'}
                          </PressButton>
                        )
                      ) : (
                        <Link href="/login" className="primary w-full disabled:opacity-50">
                          {t.desk.loginToOrder}
                        </Link>
                      )}
                    </div>
                  </form>
                  <div className="mt-4 rounded-xl border border-line bg-surface p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-muted">
                      <ShieldCheck className="h-4 w-4" />
                      {locale === 'vi' ? 'Chú ý / Lưu ý' : 'Important notes'}
                    </div>
                    <ul className="mt-3 space-y-2 text-[13px] leading-5 text-muted">
                      <li>
                        •{' '}
                        {locale === 'vi'
                          ? 'Không thay đổi liên kết khi đơn đang xử lý.'
                          : 'Do not change the target while an order is processing.'}
                      </li>
                      <li>
                        •{' '}
                        {locale === 'vi'
                          ? 'Đọc kỹ điều kiện bảo hành và phạm vi refill của từng dịch vụ.'
                          : 'Review each service warranty and refill scope.'}
                      </li>
                      <li>
                        •{' '}
                        {locale === 'vi'
                          ? 'Nội dung vi phạm pháp luật hoặc chính sách nền tảng sẽ bị từ chối.'
                          : 'Illegal or platform-prohibited content will be rejected.'}
                      </li>
                    </ul>
                  </div>
                </div>
              </aside>
            </div>
            {manualView && (
              <div id="manual-history" className="mt-6 scroll-mt-20">
                {auth.user ? (
                  <ListState>
                    <ManualHistory locale={locale} />
                  </ListState>
                ) : (
                  <EmptyState
                    title={
                      locale === 'vi'
                        ? 'Đăng nhập để theo dõi đơn thủ công'
                        : 'Sign in to track manual orders'
                    }
                  >
                    <Link href="/login" className="primary mt-4">
                      {t.nav.login}
                    </Link>
                  </EmptyState>
                )}
              </div>
            )}
          </section>
        )
      )}
      {(reviews || !view) && (
        <FadeIn>
          <section id="feedback" className={reviews ? '' : 'py-8'}>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  {!reviews && (
                    <h2 className="text-xl font-semibold tracking-tight text-ink">{t.feedback.title}</h2>
                  )}
                  {!reviews && approvedFeedbacks?.length > 0 && <p className="mt-0.5 text-sm text-muted">{t.feedback.subtitle}</p>}
                </div>

                <ListState failed={!Array.isArray(approvedFeedbacks)} loading={feedbackForm.processing}>
                  {!approvedFeedbacks?.length ? (
                    <EmptyState title={t.feedback.empty}>
                      <a href={auth.user ? '#fb-comment' : '/login'} className="primary mt-4">
                        {auth.user ? t.feedback.formTitle : t.nav.login}
                      </a>
                    </EmptyState>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {approvedFeedbacks.map((fb) => (
                        <div
                          key={fb.id}
                          className="interactive-card flex flex-col justify-between rounded-xl border border-line bg-surface p-4"
                        >
                          <div>
                            <div className="flex items-center gap-1 text-accent-text">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${
                                    i < fb.rating ? 'fill-accent-text text-accent-text' : 'text-muted'
                                  }`}
                                />
                              ))}
                            </div>
                            <p className="mt-2.5 text-sm leading-relaxed text-ink">{fb.comment}</p>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[13px] text-muted">
                            <span className="font-medium text-ink">{fb.user_name}</span>
                            <span className="">{formatDateTime(fb.created_at)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ListState>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-xl border border-line bg-surface p-5">
                  <h3 className="text-base font-semibold text-ink">{t.feedback.formTitle}</h3>

                  {auth.user ? (
                    <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-4">
                      <div>
                        <span className="block text-[13px] font-medium text-ink">
                          {t.feedback.ratingLabel}
                        </span>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => feedbackForm.setData('rating', star)}
                              className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface hover:border-accent aria-pressed:border-accent"
                              aria-pressed={star === feedbackForm.data.rating}
                              aria-label={star + (locale === 'vi' ? ' sao' : ' stars')}
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  star <= feedbackForm.data.rating
                                    ? 'fill-accent-text text-accent-text'
                                    : 'text-muted'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      {userOrderOptions.length > 0 && (
                        <div>
                          <label htmlFor="fb-order" className="block text-[13px] font-medium text-ink">
                            {t.feedback.orderOptional}
                          </label>
                          <select
                            id="fb-order"
                            value={feedbackForm.data.order_id ?? ''}
                            onChange={(e) => feedbackForm.setData('order_id', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-[13px] text-ink  "
                          >
                            <option value="">{t.feedback.noOrderSelected}</option>
                            {userOrderOptions.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label htmlFor="fb-comment" className="block text-[13px] font-medium text-ink">
                          {t.feedback.commentLabel}
                        </label>
                        <textarea
                          id="fb-comment"
                          rows={3}
                          required
                          minLength={5}
                          value={feedbackForm.data.comment}
                          onChange={(e) => feedbackForm.setData('comment', e.target.value)}
                          placeholder={t.feedback.commentPlaceholder}
                          className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink   "
                        />
                        {feedbackForm.errors.comment && (
                          <p className="mt-1 text-[13px] text-danger">{feedbackForm.errors.comment}</p>
                        )}
                      </div>

                      <PressButton
                        type="submit"
                        disabled={feedbackForm.processing}
                        className="w-full rounded-xl primary px-4 py-2 text-sm font-semibold text-ink hover:opacity-90 disabled:opacity-50"
                      >
                        {feedbackForm.processing ? t.feedback.submitting : t.feedback.submit}
                      </PressButton>
                    </form>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <p className="text-sm text-muted">{t.feedback.loginPrompt}</p>
                      <Link
                        href="/login"
                        className="inline-flex rounded-xl border border-line bg-surface px-4 py-2 text-[13px] font-semibold text-ink hover:opacity-90"
                      >
                        {t.nav.login}
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </FadeIn>
      )}
    </CustomerLayout>
  );
}
