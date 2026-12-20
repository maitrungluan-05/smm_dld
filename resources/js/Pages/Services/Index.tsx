import React, { useMemo, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
  Search,
  ShieldCheck,
  RotateCcw,
  XCircle,
  Layers,
  Star,
  CircleCheckBig,
  UserRound,
  Wallet,
} from 'lucide-react';
import CustomerLayout from '@/Layouts/CustomerLayout';
import { Count, FadeIn } from '@/components/Motion';
import { motion } from 'framer-motion';
import { siFacebook,siInstagram,siTelegram,siYoutube,siTiktok,siDiscord,siShopee,siZalo } from 'simple-icons';
const logos = [siFacebook,siInstagram,siTelegram,siYoutube,siTiktok,siDiscord,siShopee,siZalo];
import { rateLabel, serviceRate } from '@/utils/serviceRate';
import LandingBoundary from '@/components/landing/LandingBoundary';
import { useTranslations } from '@/i18n/translations';
import type {
  FeedbackItem,
  ParentCategoryGroup,
  ServiceItem,
  SharedPageProps,
} from '@/types/smm';
import { formatDateTime, formatNumber, formatVnd } from '@/utils/format';

const AgencyHome = React.lazy(() => import('./AgencyHome'));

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

interface PlatformFilter {
  key: string;
  vi: string;
  en: string;
  aliases: readonly string[];

}

const PLATFORM_FILTERS: readonly PlatformFilter[] = [
  { key: 'all', vi: 'Tất cả', en: 'All', aliases: [] },
  { key: 'facebook', vi: 'Facebook', en: 'Facebook', aliases: ['facebook'] },
  { key: 'tiktok', vi: 'TikTok', en: 'TikTok', aliases: ['tiktok'] },
  { key: 'instagram', vi: 'Instagram', en: 'Instagram', aliases: ['instagram'] },
  { key: 'youtube', vi: 'YouTube', en: 'YouTube', aliases: ['youtube'] },
  { key: 'telegram', vi: 'Telegram', en: 'Telegram', aliases: ['telegram'] },
  { key: 'discord', vi: 'Discord', en: 'Discord', aliases: ['discord'] },
  { key: 'shopee', vi: 'Shopee', en: 'Shopee', aliases: ['shopee'] },
  { key:'zalo', vi:'Zalo', en:'Zalo', aliases:['zalo'] },
  { key: 'manual', vi: 'Dịch vụ riêng', en: 'Custom', aliases: ['manual'] },
];

export default function ServicesIndex({
  catalogTree = [],
  approvedFeedbacks = [],
  userOrderOptions = [],
  stats = { active_services: 0, active_categories: 0, completed_orders: 0 },
}: ServicesPageProps) {
  const page = usePage<SharedPageProps>();
  const { auth, locale } = page.props;
  const isOrderPage = page.url.startsWith('/order');
  const t = useTranslations(locale);

  const [selectedPlatformKey, setSelectedPlatformKey] = useState('all');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showDripFeed, setShowDripFeed] = useState<boolean>(false);

  const serviceName = (srv: ServiceItem) => (locale === 'en' ? srv.name_en : srv.name_vi);
  const serviceDesc = (srv: ServiceItem) => (locale === 'en' ? srv.description_en || srv.description_vi : srv.description_vi || srv.description_en);
  const catName = (cat: { name_vi: string; name_en: string }) =>
    locale === 'en' ? cat.name_en : cat.name_vi;

  const filteredTree = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const platform = PLATFORM_FILTERS.find(item => item.key === selectedPlatformKey);
    return (catalogTree ?? [])
      .filter(parent => selectedPlatformKey === 'all' || selectedPlatformKey === 'manual'
        || platform?.aliases.some(alias => (parent.slug ?? '').toLowerCase().includes(alias)))
      .map((parent) => ({
        ...parent,
        subcategories: (parent.subcategories ?? [])
          .map((sub) => ({
            ...sub,
            services: (sub.services ?? []).filter((srv) => {
              if (selectedPlatformKey === 'manual' && srv.service_type !== 'manual') return false;
              if (!query) return true;
              return (
                srv.name_vi.toLowerCase().includes(query) ||
                srv.name_en.toLowerCase().includes(query) ||
                sub.name_vi.toLowerCase().includes(query) ||
                sub.name_en.toLowerCase().includes(query) ||
                String(srv.id) === query
              );
            }),
          }))
          .filter((sub) => sub.services.length > 0),
      }))
      .filter((parent) => parent.subcategories.length > 0);
  }, [catalogTree, selectedPlatformKey, searchTerm]);

  const allVisibleServices = useMemo(() => {
    return filteredTree.flatMap((p) => p.subcategories.flatMap((s) => s.services));
  }, [filteredTree]);

  const subcategoryOptions = useMemo(
    () => filteredTree.flatMap((parent) => parent.subcategories ?? []),
    [filteredTree]
  );
  const showSubcategories = allVisibleServices.length > 8 && subcategoryOptions.length > 1;
  const visibleTree = useMemo(() => {
    if (!showSubcategories || !subcategoryOptions.some(sub => sub.id === selectedSubcategoryId)) return filteredTree;
    return filteredTree.map(parent => ({
      ...parent,
      subcategories: parent.subcategories.filter(sub => sub.id === selectedSubcategoryId),
    })).filter(parent => parent.subcategories.length > 0);
  }, [filteredTree, selectedSubcategoryId, showSubcategories, subcategoryOptions]);
  const dropdownServices = useMemo(() => visibleTree.flatMap(parent =>
    parent.subcategories.flatMap(sub => sub.services ?? [])), [visibleTree]);

  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    () => {
      const requested = new URL(page.url, window.location.origin).searchParams.get('service');
      return allVisibleServices.find(item => String(item.id) === requested)?.id ?? allVisibleServices[0]?.id ?? null;
    }
  );

  const selectedService: ServiceItem | null = useMemo(() => {
    return (
      dropdownServices.find((s) => s.id === selectedServiceId) ??
      dropdownServices[0] ??
      null
    );
  }, [dropdownServices, selectedServiceId]);

  const isSelectedManual = selectedService?.service_type === 'manual';
  const isFlatManualPackage =
    isSelectedManual && selectedService?.min === 1 && selectedService?.max === 1;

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
      !isSelectedManual && showDripFeed && Number(orderForm.data.runs) > 0
        ? Number(orderForm.data.runs)
        : 1;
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

  const insufficientBalance =
    Boolean(auth.user) && estimatedChargeVnd > Number(auth.user?.balance_vnd ?? 0);

  if (!isOrderPage) {
    return (
      <LandingBoundary locale={locale}>
        <AgencyHome approvedFeedbacks={approvedFeedbacks} catalogTree={catalogTree} />
      </LandingBoundary>
    );
  }

  return (
<CustomerLayout>
<Head title={t.desk.title} />
<section className="account-grid">
<div><UserRound/><div><small>{locale==='vi'?'Xin chào':'Welcome'}</small><b>{auth.user?.name ?? (locale==='vi'?'Khách hàng':'Guest')}</b></div></div>
<Link href={auth.user?'/orders':'/login'}><CircleCheckBig/><div><small>{locale==='vi'?'Đơn hoàn tất':'Completed orders'}</small><b><Count value={stats.completed_orders}/></b></div></Link>
<div><Wallet/><div><small>{locale==='vi'?'Số dư ví':'Balance'}</small><strong className="text-2xl tabular-nums">{formatVnd(auth.user?.balance_vnd ?? 0)}</strong></div>
<Link className="primary ml-auto" href={auth.user?'/deposit':'/login'}>{locale==='vi'?'Nạp tiền':'Deposit'}</Link></div>
</section>
<section id="order-desk" className="pt-7">
<div className="flex flex-wrap items-center justify-between gap-4">
<h1 className="text-3xl font-semibold tracking-tight">{t.desk.title}</h1>
<div className="relative w-full sm:w-80"><Search className="absolute left-3 top-3 text-muted" size={20}/>
<input aria-label={t.desk.searchPlaceholder} className="pl-10"
              type="search"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setSelectedSubcategoryId("all"); }}
              placeholder={t.desk.searchPlaceholder}
/></div></div>
<div className="mt-5 flex snap-x gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1">
          {PLATFORM_FILTERS.map((platform) => {
            const active = selectedPlatformKey === platform.key;
const logo=logos.find(icon=>icon.slug===platform.key);
            return <button
              key={platform.key}
              type="button"
              onClick={() => {
                setSelectedPlatformKey(platform.key);
                setSearchTerm('');
                setSelectedSubcategoryId('all');
              }}
aria-pressed={active} className="relative flex min-w-[88px] flex-1 snap-start flex-col items-center justify-center gap-2 rounded-lg py-3 text-[13px] font-medium hover:bg-canvas">
{logo?<svg width="26" height="26" aria-hidden viewBox="0 0 24 24" fill={logo.slug==='tiktok'?'currentColor':'#'+logo.hex}><path d={logo.path}/></svg>:platform.key==='all'?<Layers size={26}/>:<ShieldCheck size={26}/>}
{locale==='vi'?platform.vi:platform.en}
{active&&<motion.span layoutId="platform-line" className="absolute inset-x-2 bottom-0 h-[3px] rounded-md bg-accent" transition={{duration:.23}}/>}
</button>})}</div>
<div className="mt-5">
          {showSubcategories && <label className="text-[13px] font-medium text-muted">
            {locale === 'vi' ? 'Chọn danh mục' : 'Choose category'}
            <select value={selectedSubcategoryId} onChange={(e) => setSelectedSubcategoryId(e.target.value === 'all' ? 'all' : Number(e.target.value))} className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-blue-500">
              <option value="all">{locale === 'vi' ? 'Tất cả danh mục con' : 'All subcategories'}</option>
              {subcategoryOptions.map((sub) => <option key={sub.id} value={sub.id}>{catName(sub)}</option>)}
            </select>
          </label>}
</div>
<div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(350px,40%)]">
<div className="min-w-0 space-y-5">
            {filteredTree.length === 0 ? (
              <div className="surface-elevated rounded-xl border-dashed p-10 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-white/[0.04] text-xl text-muted"><Layers className="h-5 w-5" /></span>
                <h3 className="mt-4 text-sm font-semibold text-ink">{locale === 'vi' ? 'Nền tảng đang được cập nhật dịch vụ' : 'Services are being prepared'}</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">{locale === 'vi' ? 'DLD chưa kích hoạt gói phù hợp cho lựa chọn này. Hãy thử nền tảng khác hoặc liên hệ để được tư vấn dịch vụ riêng.' : 'No active package is available for this selection yet. Try another platform or contact us for a custom service.'}</p>
                <button type="button" onClick={() => { setSelectedPlatformKey('all'); setSearchTerm(''); setSelectedSubcategoryId('all'); }} className="mt-5 rounded-xl border border-line bg-white/[0.04] px-4 py-2 text-[13px] font-semibold text-[#CBD5E1] transition-all duration-150 hover:border-white/[0.16] hover:text-muted active:scale-[0.985]">{locale === 'vi' ? 'Xem tất cả dịch vụ' : 'View all services'}</button>
              </div>
            ) : (
              visibleTree.map((parent) => (
<div key={parent.id} className="rounded-xl border border-line bg-surface p-4">
<div className="flex justify-between border-b border-line pb-3 font-semibold">
<span>{catName(parent)}</span><span className="text-[13px] text-muted">
                      {parent.subcategories.reduce((acc, s) => acc + s.services.length, 0)}{' '}
                      {t.showcase.packagesCount}
                    </span>
                  </div>
<div className="space-y-4">
                    {parent.subcategories.map((sub) => (
                      <div key={sub.id}>
<div className="my-3 text-sm font-medium text-muted">{catName(sub)}</div><div className="space-y-3">
                          {sub.services.map((srv) => {
                            const isSelected = selectedService?.id === srv.id;
                            const srvManual = srv.service_type === 'manual';
                            const rate = serviceRate(srv, locale === 'vi');

                            return (
                              <button
                                key={srv.id}
                                type="button"
                                onClick={() => { handleSelectService(srv); }}
aria-pressed={isSelected} className="service-card w-full rounded-xl border border-line p-4 text-left">
<div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">#{srv.id}
<span className="rounded-md border border-line px-2 py-0.5">
                                      {srvManual ? (locale === 'vi' ? 'Thủ công' : 'Manual') : (locale === 'vi' ? 'Tự động' : 'Automatic')}
                                    </span>
</div>
<div className="my-2 font-semibold">{serviceName(srv)}</div>
<div className="flex flex-wrap items-center gap-3 text-[13px] text-muted">
                                    <span className=" tabular-nums">
                                      Min {formatNumber(srv.min)} — Max {formatNumber(srv.max)}
                                    </span>
                                    {srv.refill && (
                                      <span className="inline-flex items-center gap-1 text-ink">
                                        <RotateCcw className="h-3 w-3" />
                                        {t.desk.refill}
                                      </span>
                                    )}
                                    {srv.cancel && (
                                      <span className="inline-flex items-center gap-1 text-muted">
                                        <XCircle className="h-3 w-3" />
                                        {t.desk.cancel}
                                      </span>
                                    )}
                                  </div>
<div className="mt-3 flex items-baseline gap-1 tabular-nums"><b className="text-lg">{rate.price}</b><span className="text-[13px] text-muted">/ {rate.unit}</span></div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

<aside className="min-w-0 lg:sticky lg:top-20">
<div className="rounded-xl border border-line bg-surface p-5">
              <div className="border-b border-line pb-4">
                <h3 className="text-base font-semibold text-ink">{t.desk.formTitle}</h3>
                {selectedService ? (
                  <div key={selectedService.id} className="motion-enter mt-2 space-y-1">
                    <div className="text-sm font-medium text-ink">
                      #{selectedService.id} · {serviceName(selectedService)}
                    </div>
                    <div className=" text-[13px] tabular-nums text-muted">
                      {rateLabel(selectedService, locale === 'vi')} ·{' '}
                      {formatNumber(selectedService.min)} – {formatNumber(selectedService.max)}
                    </div>
                    {serviceDesc(selectedService) && (
                      <p className="mt-2 rounded-xl border border-line bg-surface p-2.5 text-[13px] leading-relaxed text-ink">
                        {serviceDesc(selectedService)}
                      </p>
                    )}
                  </div>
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
                    placeholder={
                      isSelectedManual ? t.desk.linkPlaceholderManual : t.desk.linkPlaceholderApi
                    }
                    className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink   "
                  />
                  {orderForm.errors.link && (
                    <p className="mt-1 text-[13px] text-rose-400">{orderForm.errors.link}</p>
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
                    <p className="mt-1 text-[13px] text-rose-400">{orderForm.errors.quantity}</p>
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
                    <span className=" tabular-nums text-ink">
                      {formatNumber(estimatedBillableQty)}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
                    <ShieldCheck className="h-3.5 w-3.5 text-ink" />
                    {t.desk.priceGuarantee}
                  </p>
                </div>

                {((orderForm.errors as Record<string, string | undefined>).balance ||
                  orderForm.errors.service_id) && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-400/10 px-3 py-2 text-[13px] text-rose-300">
                    {(orderForm.errors as Record<string, string | undefined>).balance ||
                      orderForm.errors.service_id}
                  </div>
                )}

<div className="checkout">
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between lg:mb-3"><span className="text-[13px] text-muted">{t.desk.totalPay}</span>
<strong key={estimatedChargeVnd} className="price-pop text-xl tabular-nums sm:text-3xl">{formatVnd(estimatedChargeVnd)}</strong></div>
                {auth.user ? (
                  insufficientBalance ? (
                    <Link
                      href="/deposit"
                      className="primary w-full disabled:opacity-50"
                    >
                      {t.desk.insufficientBalance} · VietQR
                    </Link>
                  ) : (
                    <button
                      type="submit"
                      disabled={!selectedService || orderForm.processing}
                      className="primary w-full disabled:opacity-50"
                    >
                      {orderForm.processing ? t.desk.submittingOrder : (locale==='vi'?'Đặt đơn':'Place order')}
                    </button>
                  )
                ) : (
                  <Link
                    href="/login"
                    className="primary w-full disabled:opacity-50"
                  >
                    {t.desk.loginToOrder}
                  </Link>
                )}
</div>
              </form>
              <div className="mt-4 rounded-xl border border-line bg-surface p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted"><ShieldCheck className="h-4 w-4" />{locale === 'vi' ? 'Chú ý / Lưu ý' : 'Important notes'}</div>
                <ul className="mt-3 space-y-2 text-[13px] leading-5 text-muted">
                  <li>• {locale === 'vi' ? 'Không thay đổi liên kết khi đơn đang xử lý.' : 'Do not change the target while an order is processing.'}</li>
                  <li>• {locale === 'vi' ? 'Đọc kỹ điều kiện bảo hành và phạm vi refill của từng dịch vụ.' : 'Review each service warranty and refill scope.'}</li>
                  <li>• {locale === 'vi' ? 'Nội dung vi phạm pháp luật hoặc chính sách nền tảng sẽ bị từ chối.' : 'Illegal or platform-prohibited content will be rejected.'}</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 4. Customer Feedback Section */}
<FadeIn>
      <section id="feedback" className="py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                {t.feedback.title}
              </h2>
              <p className="mt-0.5 text-sm text-muted">{t.feedback.subtitle}</p>
            </div>

            {approvedFeedbacks.length === 0 ? (
              <div className="rounded-xl border border-line bg-surface p-6 text-sm text-muted">
                {t.feedback.empty}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {approvedFeedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="flex flex-col justify-between rounded-xl border border-line bg-surface p-4"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-accent">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < fb.rating ? 'fill-accent text-accent' : 'text-muted'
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
                          className="rounded-xl border border-line bg-surface p-1.5 hover:border-line"
                          aria-label={`${star} stars`}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              star <= feedbackForm.data.rating
                                ? 'fill-accent text-accent'
                                : 'text-muted'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {userOrderOptions.length > 0 && (
                    <div>
                      <label
                        htmlFor="fb-order"
                        className="block text-[13px] font-medium text-ink"
                      >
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
                    <label
                      htmlFor="fb-comment"
                      className="block text-[13px] font-medium text-ink"
                    >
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
                      <p className="mt-1 text-[13px] text-rose-400">{feedbackForm.errors.comment}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={feedbackForm.processing}
                    className="w-full rounded-xl primary px-4 py-2 text-sm font-semibold text-ink hover:opacity-90 disabled:opacity-50"
                  >
                    {feedbackForm.processing ? t.feedback.submitting : t.feedback.submit}
                  </button>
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
</FadeIn></CustomerLayout>
  );
}
