import { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { siFacebook, siInstagram, siTelegram, siTiktok, siYoutube, siZalo } from 'simple-icons';
import { formatVnd, formatNumber } from '@/utils/format';
import { serviceRate } from '@/utils/serviceRate';
import type { ParentCategoryGroup } from '@/types/smm';

const platforms = [siFacebook, siTiktok, siInstagram, siYoutube, siTelegram, siZalo];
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
                        network: platforms.find(icon => normalize(item.platform || parent.slug).includes(icon.slug))?.title || item.platform?.trim() || parent.name_vi,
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
    const minimum = useMemo(
        () =>
            services.reduce(
                (min, s) =>
                    s.service_type === 'api' && s.price_vnd > 0 ? Math.min(min, s.price_vnd) : min,
                Infinity,
            ),
        [services],
    );
    const networks = Array.from(new Set(services.map(s => s.network).filter(Boolean)));
    const tabs = Array.from(new Set([...platforms.map(icon => icon.title), ...networks]));
    const results = useMemo(() => {
        const selected = filter ? services.filter(s => s.network === filter) : services;
        const term = normalize(query.trim());
        if (!term) return selected;
        const words = term.split(/\s+/);
        return selected.filter((s) =>
            /^#?\d+$/.test(term)
                ? String(s.id) === term.replace('#', '')
                : words.every((w) => s.index.includes(w)),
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
            <section className="grid items-center gap-9 py-10 lg:grid-cols-2 lg:gap-14 lg:py-16">
              <div>
                <h1 className="text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-[1.08] tracking-[-.055em]">
                    {vi ? 'Dịch vụ' : 'Social media'}<br/>
                    <span className="text-accent">{vi ? 'mạng xã hội' : 'services'}</span>
                </h1>
                <p className="mt-5 leading-7 text-muted">
                    {vi
                        ? 'Tra giá lượt xem, lượt thích và lượt theo dõi'
                        : 'Compare rates for views, likes and followers'}
                    {Number.isFinite(minimum) && <strong className="font-semibold text-ink"> {vi?'từ ':'from '}{formatVnd(minimum)} {vi?'/ 1.000 lượt':'per 1,000'}</strong>}.
                </p>
                <form
                    role="search"
                    onSubmit={(e) => {
                        e.preventDefault();
                        showResults();
                    }}
                    className="search mx-auto mt-8 flex max-w-[680px] items-center gap-2 rounded-xl border border-line bg-surface p-2 pl-4"
                >
                    <Search aria-hidden size={21} className="shrink-0 text-muted" />
                    <input
                        aria-label={label}
                        type="search"
                        className="h-11 min-w-0 flex-1 px-1 text-base"
                        placeholder={vi ? 'Tên dịch vụ hoặc mã số' : 'Service name or ID'}
                        value={query}
                        onChange={(e) => {setFilter(''); change(e.target.value)}}
                    />
                    <button
                        aria-label={label}
                        className="flex h-11 items-center justify-center gap-3 rounded-lg bg-accent px-3 font-semibold text-[color:var(--on-accent)] hover:opacity-90 sm:px-5"
                    >
                        <span className="hidden text-sm sm:inline">{label}</span>
                        <ArrowRight size={20} />
                    </button>
                </form>
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {platforms.map((icon) => (
                        <button
                            key={icon.slug}
                            aria-pressed={filter === icon.title}
                            onClick={() => {
                                choose(filter === icon.title ? '' : icon.title);
                                showResults();
                            }}
                            className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border border-line bg-surface text-[11px] font-medium hover:border-accent aria-pressed:border-accent"
                        >
                            <svg
                                aria-hidden
                                width="26"
                                height="26"
                                viewBox="0 0 24 24"
                                fill={icon.slug === 'tiktok' ? 'currentColor' : '#' + icon.hex}
                            >
                                <path d={icon.path} />
                            </svg>
                            {icon.title}
                        </button>
                    ))}
                </div>
              </div>
              <div className="browser-frame overflow-hidden rounded-xl border border-line bg-surface">
                <div className="flex items-center gap-1.5 border-b border-line px-4 py-3 text-xs text-muted">
                  <span aria-hidden className="h-2 w-2 rounded-md bg-accent"/>
                  <span aria-hidden className="h-2 w-2 rounded-md bg-line"/>
                  <span aria-hidden className="h-2 w-2 rounded-md bg-line"/>
                  <span className="mx-auto pr-8">DLD SMM Studio · /order</span>
                </div>
                <div className="aspect-[1.62] overflow-hidden">
                  <img className="w-[108%] max-w-none" width="1280" height="840" src="/studio-order.webp" alt={vi?'Giao diện chọn dịch vụ và đặt đơn SMM':'SMM service selection and order form'}/>
                </div>
              </div>
            </section>
            <dl className="stats-band grid grid-cols-3 divide-x divide-line border-y border-line py-6 text-center">
              {[[vi?'Dịch vụ':'Services',formatNumber(services.length)],[vi?'Nền tảng':'Platforms',formatNumber(networks.length)],[vi?'Giá từ / 1.000':'From / 1,000',Number.isFinite(minimum)?formatVnd(minimum):'—']].map(([title,value])=>
                <div key={title} className="flex flex-col-reverse gap-1"><dt className="text-xs text-muted sm:text-sm">{title}</dt><dd className="text-xl font-semibold tracking-tight sm:text-3xl">{value}</dd></div>)}
            </dl>
            <section id="prices" tabIndex={-1} className="section focus:outline-none">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <h2>{vi ? 'Bảng giá dịch vụ' : 'Service rates'}</h2>
                    <Link href="/order" className="flex items-center gap-2 text-sm font-medium">
                        {vi ? 'Mở trang đặt đơn' : 'Open order page'} <ArrowUpRight size={16} />
                    </Link>
                </div>
                <div role="group" aria-label={vi?'Lọc theo nền tảng':'Filter by platform'} className="flex flex-wrap gap-2 pb-3">
                  {['',...tabs].map(tab=><button key={tab} aria-pressed={filter===tab} onClick={()=>choose(tab)} className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm font-medium aria-pressed:bg-ink aria-pressed:text-surface">{tab || (vi?'Tất cả':'All')}</button>)}
                </div>
                <div
                    aria-live="polite"
                    className="mb-3 flex flex-wrap items-center gap-4 text-sm text-muted"
                >
                    {query && (
                        <>
                            {formatNumber(results.length)} {vi ? 'kết quả cho' : 'matches for'} “{query}”
                            <button
                                onClick={() => change('')}
                                className="flex items-center gap-1 text-ink"
                            >
                                <X size={16} />
                                {vi ? 'Xóa lọc' : 'Clear'}
                            </button>
                        </>
                    )}
                </div>
                {!results.length ? (
                    <p
                        role="status"
                        className="rounded-xl border border-line bg-surface p-8 text-center text-muted"
                    >
                        {services.length
                            ? vi
                                ? 'Không tìm thấy dịch vụ. Hãy thử tên nền tảng hoặc mã khác.'
                                : 'No matches. Try another platform or ID.'
                            : vi
                              ? 'Chưa có dịch vụ được công bố.'
                              : 'No published services yet.'}
                    </p>
                ) : (
                    <div className="overflow-hidden rounded-xl border border-line bg-surface">
                        <table className="w-full table-fixed text-left text-sm">
                            <thead className="bg-canvas text-xs text-muted">
                                <tr>
                                    <th className="p-3 font-medium sm:p-5">
                                        {vi ? 'Dịch vụ' : 'Service'}
                                    </th>
                                    <th className="hidden w-36 font-medium md:table-cell">
                                        {vi ? 'Tối thiểu' : 'Minimum'}
                                    </th>
                                    <th className="w-28 text-right font-medium sm:w-44">
                                        {vi ? 'Đơn giá' : 'Rate'}
                                    </th>
                                    <th className="w-36">
                                        <span className="sr-only">{vi ? 'Đặt đơn' : 'Order'}</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.slice(0, limit).map((s) => {
                                    const rate = serviceRate(s, vi);
                                    const href = '/order?service=' + s.id;
                                    return (
                                        <tr key={s.id} className="rate-row border-t border-line">
                                            <td className="p-3 sm:p-5">
                                                <Link className="font-medium leading-6" href={href}>
                                                    {s.name}
                                                </Link>
                                                <div className="mt-1 text-xs text-muted">
                                                    #{s.id} · {s.network}{' '}
                                                    <span className="md:hidden">
                                                        · Min {formatNumber(s.min)}
                                                    </span>
                                                </div>
                                                <div className="mt-2 flex flex-wrap gap-1">
                                                    {[s.service_type==='manual' && (vi?'Thủ công':'Manual'),s.service_type==='api' && (vi?'Tự động':'Automated'),s.refill && (vi?'Bảo hành':'Refill'),s.cancel && (vi?'Có thể hủy':'Cancelable')].filter(Boolean).map(b=><span key={String(b)} className="rounded-md border border-line bg-canvas px-2 py-1 text-xs">{b}</span>)}
                                                </div>
                                            </td>
                                            <td className="hidden tabular-nums md:table-cell">
                                                {formatNumber(s.min)}
                                            </td>
                                            <td className="pr-4 text-right font-semibold tabular-nums">
                                                {rate.price}
                                                <div className="mt-1 text-xs font-normal text-muted">
                                                    / {rate.unit}
                                                </div>
                                            </td>
                                            <td>
                                                <Link
                                                    href={href}
                                                    aria-label={(vi ? 'Đặt ' : 'Order ') + s.name}
                                                    className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-accent px-3 text-sm font-semibold text-[color:var(--on-accent)]"
                                                >
                                                    {vi?'Đặt ngay':'Order now'} <ArrowUpRight size={15} />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {results.length > limit && (
                            <button
                                className="w-full border-t border-line py-4 text-sm font-medium"
                                onClick={() => setLimit((n) => n + 12)}
                            >
                                {vi ? 'Xem thêm' : 'Show more'} ({formatNumber(results.length - limit)})
                            </button>
                        )}
                    </div>
                )}
            </section>
        </>
    );
}
