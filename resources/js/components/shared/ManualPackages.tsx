import { useState } from 'react';
import type { Locale, ServiceItem } from '@/types/smm';
import { useTranslations } from '@/i18n/translations';
import { rateLabel } from '@/utils/serviceRate';
import { formatNumber } from '@/utils/format';
import { PressButton, Stagger } from '@/components/Motion';
import { Check, Search } from 'lucide-react';
import EmptyState from './EmptyState';

type Props = {
  items: ServiceItem[];
  selected?: number;
  locale: Locale;
  query: string;
  onQuery: (text: string) => void;
  onSelect: (item: ServiceItem) => void;
};

export default function ManualPackages({ items, selected, locale, query, onQuery, onSelect }: Props) {
  const vi = locale === 'vi';
  const { desk } = useTranslations(locale);
  const [limit, setLimit] = useState(12);
  const visible = items.slice(0, limit);
  const pinned = items.find((item) => item.id === selected);
  if (pinned && !visible.includes(pinned)) visible[visible.length - 1] = pinned;

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>
          {vi ? 'Gói dịch vụ' : 'Service packages'} ({formatNumber(items.length)})
        </h2>
        <a className="text-sm font-semibold text-accent-text" href="#manual-history">
          {vi ? 'Theo dõi đơn' : 'Track orders'}
        </a>
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-3 text-muted" size={20} />
        <input
          type="search"
          value={query}
          placeholder={desk.searchPlaceholder}
          aria-label={desk.searchPlaceholder}
          onChange={(e) => {
            setLimit(12);
            onQuery(e.target.value);
          }}
        />
      </div>
      {!items.length ? (
        <EmptyState title={desk.noServicesTitle}>
          {query && (
            <PressButton className="primary mt-4" onClick={() => onQuery('')}>
              {vi ? 'Xóa lọc' : 'Clear'}
            </PressButton>
          )}
        </EmptyState>
      ) : (
        <Stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {visible.map((item) => {
            const active = item.id === selected;
            const name = vi ? item.name_vi : item.name_en || item.name_vi;
            const detail = vi ? item.description_vi : item.description_en || item.description_vi;
            return (
              <PressButton
                key={item.id}
                lift
                aria-pressed={active}
                className="service-card flex h-full w-full flex-col gap-3 rounded-xl border border-line bg-surface p-4 text-left"
                onClick={() => {
                  onSelect(item);
                  if (window.matchMedia('(max-width:1023px)').matches)
                    document.getElementById('order-details')?.scrollIntoView({ block: 'start' });
                }}
              >
                <span className="flex w-full items-center justify-between gap-2 text-[13px] text-muted">
                  #{item.id} · {item.platform}
                  {active && <Check className="shrink-0 text-accent-text" size={18} />}
                </span>
                <span className="font-semibold">{name}</span>
                {detail && <span className="line-clamp-3 text-sm text-muted">{detail}</span>}
                <span className="mt-auto w-full border-t border-line pt-3 font-semibold tabular-nums text-accent-text">
                  {rateLabel(item, vi)}
                </span>
                <span className="text-[13px] text-muted">
                  {vi ? 'Số lượng' : 'Quantity'} · {formatNumber(item.min)} – {formatNumber(item.max)}
                </span>
              </PressButton>
            );
          })}
        </Stagger>
      )}
      {items.length > limit && (
        <PressButton className="min-h-11 w-full text-accent-text" onClick={() => setLimit((n) => n + 12)}>
          {vi ? 'Xem thêm' : 'Show more'} ({items.length - limit})
        </PressButton>
      )}
    </section>
  );
}
