import type { Locale } from '@/types/smm';

export function formatVnd(amount: number | null | undefined): string {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Math.round(safe))}đ`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '—';
  }
  return new Intl.NumberFormat('vi-VN').format(Number(value));
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getStatusStyle(
  status: string,
  locale: Locale = 'vi'
): { label: string; className: string } {
  const key = status.toLowerCase();

  switch (key) {
    case 'completed':
      return {
        label: locale === 'en' ? 'Completed' : 'Hoàn thành',
        className: 'border-emerald-500/30 bg-emerald-400/10 text-emerald-400',
      };
    case 'in progress':
    case 'processing':
      return {
        label: locale === 'en' ? 'In progress' : 'Đang xử lý',
        className: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
      };
    case 'pending':
      return {
        label: locale === 'en' ? 'Pending' : 'Chờ xử lý',
        className: 'border-white/10 bg-blue-500/10 text-[#C8CDD6]',
      };
    case 'partial':
      return {
        label: locale === 'en' ? 'Partial' : 'Hoàn một phần',
        className: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      };
    case 'canceled':
    case 'cancelled':
      return {
        label: locale === 'en' ? 'Canceled' : 'Đã hủy',
        className: 'border-white/10 bg-[#111113] text-slate-400',
      };
    case 'failed':
      return {
        label: locale === 'en' ? 'Failed' : 'Lỗi gửi đơn',
        className: 'border-rose-500/30 bg-rose-400/10 text-rose-400',
      };
    case 'approved':
      return {
        label: locale === 'en' ? 'Approved' : 'Đã duyệt',
        className: 'border-emerald-500/30 bg-emerald-400/10 text-emerald-400',
      };
    case 'rejected':
      return {
        label: locale === 'en' ? 'Rejected' : 'Từ chối',
        className: 'border-rose-500/30 bg-rose-400/10 text-rose-400',
      };
    default:
      return {
        label: status,
        className: 'border-white/10 bg-[#09090B] text-[#C8CDD6]',
      };
  }
}
