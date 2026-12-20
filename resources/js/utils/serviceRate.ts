import type { ServiceItem } from '@/types/smm';
import { formatVnd } from './format';

type Rate = Pick<ServiceItem, 'service_type' | 'min' | 'max' | 'price_vnd'>;

// Variable manual rates are stored per thousand. Only the display is normalized.
export function serviceRate(s: Rate, vi: boolean) {
  if (s.service_type !== 'manual') {
    return { price: formatVnd(s.price_vnd), unit: vi ? '1.000' : '1,000' };
  }
  const fixed = s.min === 1 && s.max === 1;
  const amount = fixed ? s.price_vnd : s.price_vnd / 1000;
  return {
    price: amount.toLocaleString(vi ? 'vi-VN' : 'en-US', { maximumFractionDigits: 5 }) + 'đ',
    unit: vi ? 'gói' : 'package',
  };
}

export function rateLabel(s: Rate, vi: boolean) {
  const { price, unit } = serviceRate(s, vi);
  return price + ' / ' + unit;
}
