import { motion, useReducedMotion } from 'framer-motion';
import { Gift, Globe, Layers, Plug, ShieldCheck } from 'lucide-react';
import {
  siFacebook, siTiktok, siInstagram, siYoutube, siTelegram, siShopee, siThreads,
  siKick, siGoogle, siDiscord, siSpotify, siZalo,
} from 'simple-icons';
import { PressButton } from '@/components/Motion';
import { formatNumber } from '@/utils/format';
import type { ServiceItem } from '@/types/smm';

const brands = {
  facebook: siFacebook, tiktok: siTiktok, instagram: siInstagram, youtube: siYoutube,
  telegram: siTelegram, shopee: siShopee, threads: siThreads, kick: siKick,
  google: siGoogle, discord: siDiscord, spotify: siSpotify, zalo: siZalo,
};
const symbols = { all: Layers, manual: ShieldCheck, api: Plug, free: Gift, traffic: Globe };
type Brand = keyof typeof brands;
export type PlatformKey = Brand | keyof typeof symbols;
const brandKeys = Object.keys(brands) as Brand[];
export const platformKeys: PlatformKey[] = ['all', ...brandKeys, 'traffic', 'manual', 'api', 'free'];

export function platformOf(value: string): Brand | 'traffic' | undefined {
  const name = value.toLowerCase().replace(/shoppe/g, 'shopee').replace(/[\s_-]/g, '');
  return brandKeys.find(key => name.includes(key)) ?? (name.includes('traffic') ? 'traffic' : undefined);
}

export function serviceFilters(service: ServiceItem, parent: string): PlatformKey[] {
  const keys: PlatformKey[] = ['all'];
  const brand = platformOf(service.platform || '') ?? platformOf(parent);
  if (brand) keys.push(brand);
  if (service.service_type === 'manual' || service.service_type === 'api') keys.push(service.service_type);
  if (service.price_vnd === 0 || service.service_type === 'free') keys.push('free');
  return keys;
}

interface ChipProps {
  platform: PlatformKey;
  count: number;
  selected: boolean;
  vi: boolean;
  onSelect: () => void;
}

export function PlatformChip({ platform, count, selected, vi, onSelect }: ChipProps) {
  const reduced = useReducedMotion();
  const logo = brands[platform as Brand];
  const Icon = symbols[platform as keyof typeof symbols];
  const labels = {
    all: vi ? 'Tất cả' : 'All',
    manual: vi ? 'Thủ công' : 'Manual',
    api: 'API',
    free: vi ? 'Miễn phí' : 'Free',
    traffic: 'Traffic',
  };
  const label = logo?.title ?? labels[platform as keyof typeof symbols];
  return (
    <PressButton
      aria-pressed={selected}
      aria-label={label + ', ' + count + (vi ? ' dịch vụ' : ' services')}
      onClick={onSelect}
      whileHover={reduced ? undefined : 'hover'}
      className="relative isolate flex min-h-[96px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface px-1 py-2 text-[13px] font-medium hover:border-accent"
    >
      {selected && (
        <motion.span
          aria-hidden
          layoutId={reduced ? undefined : 'order-platform'}
          className="absolute -inset-px -z-10 rounded-xl border border-accent bg-accent-soft"
          transition={{ duration: reduced ? 0 : 0.25, ease: 'easeOut' }}
        />
      )}
      <motion.span
        aria-hidden
        variants={{ hover: { y: -2, rotate: 6 } }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        <motion.span
          className="grid h-7 w-7 place-items-center"
          animate={{ scale: selected && !reduced ? [1, 1.15, 1] : 1 }}
          transition={{ duration: reduced ? 0 : 0.25, ease: 'easeOut' }}
        >
          {logo ? (
            <svg width="28" height="28" viewBox="0 0 24 24"
              fill={logo.hex === '000000' ? 'currentColor' : '#' + logo.hex}>
              <path d={logo.path} />
            </svg>
          ) : <Icon size={28} className={selected ? 'text-accent-text' : 'text-ink'} />}
        </motion.span>
      </motion.span>
      <span className="leading-5">{label}</span>
      <span className="text-[13px] leading-4 tabular-nums text-muted">{formatNumber(count)}</span>
    </PressButton>
  );
}
