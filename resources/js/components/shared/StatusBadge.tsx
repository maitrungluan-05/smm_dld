import type { Locale } from '@/types/smm';
import { getStatusStyle } from '@/utils/format';

export function StatusBadge({ status, locale, children }: { status: string; locale: Locale; children?: string }) {
  const { label } = getStatusStyle(status, locale);
  const tone = /^(completed|approved|active)$/i.test(status)
    ? 'success'
    : /^(failed|rejected|error)$/i.test(status)
      ? 'danger'
      : /^(pending|partial)$/i.test(status)
        ? 'warning'
        : /^(processing|in progress)$/i.test(status)
          ? 'info'
          : 'neutral';
  return (
    <span className="status-badge" data-tone={tone}>
      {children ?? label}
    </span>
  );
}
