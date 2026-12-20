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
        className: 'status-badge text-success',
      };
    case 'in progress':
    case 'processing':
      return {
        label: locale === 'en' ? 'In progress' : 'Đang xử lý',
        className: 'status-badge text-accent-text',
      };
    case 'pending':
      return {
        label: locale === 'en' ? 'Pending' : 'Chờ xử lý',
        className: 'status-badge text-warning',
      };
    case 'partial':
      return {
        label: locale === 'en' ? 'Partial' : 'Hoàn một phần',
        className: 'status-badge text-warning',
      };
    case 'canceled':
    case 'cancelled':
      return {
        label: locale === 'en' ? 'Canceled' : 'Đã hủy',
        className: 'status-badge text-muted',
      };
    case 'failed':
      return {
        label: locale === 'en' ? 'Failed' : 'Lỗi gửi đơn',
        className: 'status-badge text-danger',
      };
    case 'approved':
      return {
        label: locale === 'en' ? 'Approved' : 'Đã duyệt',
        className: 'status-badge text-success',
      };
    case 'rejected':
      return {
        label: locale === 'en' ? 'Rejected' : 'Từ chối',
        className: 'status-badge text-danger',
      };
    default:
      return {
        label: status,
        className: 'status-badge text-warning',
      };
  }
}
