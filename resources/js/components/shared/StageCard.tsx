import type { ReactNode } from 'react';

export function StageCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={'surface-context stage-panel overflow-hidden rounded-xl border border-line bg-surface ' + className}>
      {children}
    </div>
  );
}
