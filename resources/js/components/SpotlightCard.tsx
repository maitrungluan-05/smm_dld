import type { HTMLAttributes } from 'react';

export default function SpotlightCard({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={'interactive-card rounded-xl border border-line bg-surface ' + className} />
  );
}
