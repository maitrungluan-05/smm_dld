import { usePage } from '@inertiajs/react';
import { CardWatermark } from './CardWatermark';
import type { ReactNode } from 'react';
import { ClipboardList } from 'lucide-react';

export default function EmptyState({
  compact = false,
  title,
  description,
  children,
}: {
  compact?: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  const { component } = usePage();
  if (compact) return <p role="status" className="text-muted">{title}</p>;
  return (
    <div role="status" className="relative isolate overflow-hidden rounded-xl border border-line bg-surface px-5 py-12 text-center">
      {!component.startsWith("Admin/") && <CardWatermark platform="instagram"/>}
      <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-xl bg-accent-soft text-accent-text">
        <ClipboardList aria-hidden size={26} />
      </div>
      <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
      {description && <p className="mx-auto mb-5 mt-2 max-w-md text-muted">{description}</p>}
      {children}
    </div>
  );
}
