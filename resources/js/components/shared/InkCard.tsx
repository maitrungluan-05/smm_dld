import type { ReactNode } from 'react';
import { CardWatermark } from './CardWatermark';
import { PageBackground } from './PageBackground';

export function InkCard({ children, className = '', watermark, grid = true }: {
  children: ReactNode;
  className?: string;
  watermark?: string;
  grid?: boolean;
}) {
  return (
    <div className={'ink-block ink-card rounded-xl ' + className}>
      {grid && <PageBackground variant="app" gridStrength="normal" logos={0} />}
      {watermark && <CardWatermark platform={watermark} />}
      {children}
    </div>
  );
}
