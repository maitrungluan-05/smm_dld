import { site } from '@/config/site';
import { landingDescription } from '@/i18n/translations';
import EmptyState from '@/components/shared/EmptyState';
import { MarketingHero } from '@/Layouts/MarketingLayout';
import { CountUp, FadeIn, FilterTab, PlatformChip, PressButton, ServiceRow, Stagger } from '@/components/Motion';
import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { platforms } from '@/components/shared/FloatingLogos';
import { formatNumber } from '@/utils/format';
import { serviceRate } from '@/utils/serviceRate';
import type { ParentCategoryGroup } from '@/types/smm';

const HeroStage = lazy(() => import('./HeroStage'));

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

export default function Catalog({ tree, vi }: { tree: ParentCategoryGroup[]; vi: boolean }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  function choose(value: string) {
    setFilter(value);
    change('');
  }
  const [limit, setLimit] = useState(6);
  const services = useMemo(
    () =>
      tree.flatMap((parent) =>
        parent.subcategories.flatMap((sub) =>
          sub.services.map((item) => ({
            ...item,
            network:
              platforms.find((icon) => normalize(item.platform || parent.slug).includes(icon.slug))?.title ||
              item.platform?.trim() ||
              parent.name_vi,
            name: vi ? item.name_vi : item.name_en || item.name_vi,
            index: normalize(
              [
                parent.slug,
                parent.name_vi,
                parent.name_en,
                sub.name_vi,
                sub.name_en,
                item.platform,
                item.name_vi,
                item.name_en,
              ].join(' '),
            ),
          })),
        ),
      ),
    [tree, vi],
  );
  const networks = Array.from(new Set(services.map((s) => s.network).filter(Boolean)));
  const showStats = services.length >= site.stats.minServices && networks.length >= site.stats.minPlatforms;
  const tabs = Array.from(new Set([...platforms.map((icon) => icon.title), ...networks]));
  const results = useMemo(() => {
    const selected = filter ? services.filter((s) => s.network === filter) : services;
    const term = normalize(query.trim());
    if (!term) return selected;
    const words = term.split(/\s+/);
    return selected.filter((s) =>
      /^#?\d+$/.test(term) ? String(s.id) === term.replace('#', '') : words.every((w) => s.index.includes(w)),
    );
  }, [services, query, filter]);
  function change(value: string) {
    setQuery(value);
    setLimit(6);
  }
  function showResults() {
    document.getElementById('prices')?.focus();
    document.getElementById('prices')?.scrollIntoView();
  }
  const label = vi ? 'Tìm dịch vụ' : 'Search services';
  return (
    <>
      <MarketingHero>
        <div>
          <h1 className="text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-[1.08] tracking-[-.055em]">
            {vi ? 'Dịch vụ' : 'Social media'}
            <br />
            <span className="text-accent-text">{vi ? 'mạng xã hội' : 'services'}</span>
          </h1>
          <p className="mt-5 max-w-lg leading-7 text-muted">{landingDescription[vi ? 'vi' : 'en']}</p>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              showResults();
            }}
            className="search surface-context mx-auto mt-8 flex max-w-[680px] items-center gap-2 rounded-xl border border-line bg-surface p-2 pl-4"
          >
            <Search aria-hidden size={21} className="shrink-0 text-muted" />
            <input
              aria-label={label}
              type="search"
              className="h-11 min-w-0 flex-1 px-1 text-base"
              placeholder={vi ? 'Tên dịch vụ hoặc mã số' : 'Service name or ID'}
              value={query}
              onChange={(e) => {
                setFilter('');
                change(e.target.value);
              }}
            />
            <PressButton
              type="submit"
              aria-label={label}
              className="flex h-11 items-center justify-center gap-3 rounded-lg bg-accent px-3 font-semibold text-on-accent hover:opacity-90 sm:px-5"
            >
              <span className="hidden text-sm sm:inline">{label}</span>
              <ArrowRight size={20} />
            </PressButton>
          </form>
          <Stagger className="surface-context mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
            {platforms.map((icon) => (
              <PlatformChip
                key={icon.slug}
                icon={icon}
                selected={filter === icon.title}
                onClick={() => {
                  choose(filter === icon.title ? '' : icon.title);
                  showResults();
                }}
              />
            ))}
          </Stagger>
        </div>
        <Suspense
          fallback={<div className="stage-shell rounded-xl border border-line bg-surface" aria-busy="true" />}
        >
          <HeroStage vi={vi} background={false} />
        </Suspense>
      </MarketingHero>
      {showStats && (
        <dl className="stats-band grid grid-cols-2 divide-x divide-line border-y border-line py-6 text-center">
          {([
            [vi ? 'Dịch vụ' : 'Services', services.length],
            [vi ? 'Nền tảng' : 'Platforms', networks.length],
          ] as const).map(([title, value]) => (
            <div key={title} className="flex flex-col-reverse gap-1">
              <dt className="text-[13px] text-muted sm:text-sm">{title}</dt>
              <dd className="text-xl font-semibold tracking-tight sm:text-3xl"><CountUp value={value} /></dd>
            </div>
          ))}
        </dl>
      )}
      <section id="prices" tabIndex={-1} className="section focus:outline-none">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2>{vi ? 'Bảng giá dịch vụ' : 'Service rates'}</h2>
          <Link href="/order" className="flex items-center gap-2 text-sm font-medium">
            {vi ? 'Mở trang đặt đơn' : 'Open order page'} <ArrowUpRight size={16} />
          </Link>
        </div>
        <div
          role="group"
          aria-label={vi ? 'Lọc theo nền tảng' : 'Filter by platform'}
          className="flex flex-wrap gap-2 pb-3"
        >
          {['', ...tabs].map((tab) => (
            <FilterTab
              key={tab}
              group="price-line"
              slideBackground
              active={filter === tab}
              onClick={() => choose(tab)}
              className="border border-line bg-surface"
            >
              {tab || (vi ? 'Tất cả' : 'All')}
            </FilterTab>
          ))}
        </div>
        <div aria-live="polite" className="mb-3 flex flex-wrap items-center gap-4 text-sm text-muted">
          {query && (
            <>
              <CountUp value={results.length} /> {vi ? 'kết quả cho' : 'matches for'} “{query}”
              <button onClick={() => change('')} className="flex items-center gap-1 text-ink">
                <X size={16} />
                {vi ? 'Xóa lọc' : 'Clear'}
              </button>
            </>
          )}
        </div>
        {!results.length ? (
          <EmptyState title={services.length
              ? vi
                ? 'Không tìm thấy dịch vụ. Hãy thử tên nền tảng hoặc mã khác.'
                : 'No matches. Try another platform or ID.'
              : vi
                ? 'Chưa có dịch vụ được công bố.'
                : 'No published services yet.'}>
            {services.length > 0 && <PressButton className="primary mt-4" onClick={() => choose('')}>
              {vi ? 'Xem tất cả dịch vụ' : 'View all services'}
            </PressButton>}
          </EmptyState>
        ) : (
          <FadeIn className="overflow-hidden rounded-xl border border-line bg-surface">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="bg-canvas text-[13px] text-muted">
                <tr>
                  <th className="p-3 font-medium sm:p-5">{vi ? 'Dịch vụ' : 'Service'}</th>
                  <th className="hidden w-36 font-medium md:table-cell">{vi ? 'Tối thiểu' : 'Minimum'}</th>
                  <th className="w-28 text-right font-medium sm:w-44">{vi ? 'Đơn giá' : 'Rate'}</th>
                  <th className="w-36">
                    <span className="sr-only">{vi ? 'Đặt đơn' : 'Order'}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.slice(0, limit).map((s) => {
                  const rate = serviceRate(s, vi);
                  const conditions = (vi ? s.description_vi : s.description_en)?.trim();
                  const href = '/order?service=' + s.id;
                  return (
                    <ServiceRow key={s.id}>
                      <td className="p-3 sm:p-5">
                        <Link className="font-medium leading-6" href={href}>
                          {s.name}
                        </Link>
                        <div className="mt-1 text-[13px] text-muted">
                          #{s.id} · {s.network} <span className="md:hidden">· Min {formatNumber(s.min)}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {[
                            s.service_type === 'manual' && (vi ? 'Thủ công' : 'Manual'),
                            s.service_type === 'api' && (vi ? 'Tự động' : 'Automated'),
                            s.refill && (vi ? 'Bảo hành' : 'Refill'),
                            s.cancel && (vi ? 'Có thể hủy' : 'Cancelable'),
                          ]
                            .filter(Boolean)
                            .map((b) => (
                              <span
                                key={String(b)}
                                className="rounded-md border border-line bg-canvas px-2 py-1 text-[13px]"
                              >
                                {b}
                              </span>
                            ))}
                        </div>
                        {conditions && (
                          <details className="mt-2 text-[13px] text-muted">
                            <summary className="cursor-pointer font-medium text-accent-text">
                              {vi ? 'Điều kiện dịch vụ' : 'Service details'}
                            </summary>
                            <p className="mt-2 whitespace-pre-line leading-6">{conditions}</p>
                          </details>
                        )}
                      </td>
                      <td className="hidden tabular-nums md:table-cell">{formatNumber(s.min)}</td>
                      <td className="pr-4 text-right font-semibold tabular-nums">
                        {rate.price}
                        <div className="mt-1 text-[13px] font-normal text-muted">/ {rate.unit}</div>
                      </td>
                      <td>
                        <Link
                          href={href}
                          aria-label={(vi ? 'Đặt ' : 'Order ') + s.name}
                          className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-accent px-3 text-sm font-semibold text-on-accent"
                        >
                          {vi ? 'Đặt ngay' : 'Order now'} <ArrowUpRight size={15} />
                        </Link>
                      </td>
                    </ServiceRow>
                  );
                })}
              </tbody>
            </table>
            {results.length > limit && (
              <PressButton
                className="w-full border-t border-line py-4 text-sm font-medium"
                onClick={() => setLimit((n) => n + 12)}
              >
                {vi ? 'Xem thêm' : 'Show more'} ({formatNumber(results.length - limit)})
              </PressButton>
            )}
          </FadeIn>
        )}
      </section>
    </>
  );
}
