import type { ReactNode } from 'react';
import { PageBackground } from './PageBackground';

export function InkSection({ children, id, className = '', as: Tag = 'section', logos = 6 }: {
  children: ReactNode;
  id?: string;
  className?: string;
  as?: 'section' | 'footer';
  logos?: number;
}) {
  return (
    <Tag id={id} className="ink-block ink-section">
      <PageBackground variant="hero" gridStrength="strong" logos={logos} />
      <div className={'wrap ' + className}>{children}</div>
    </Tag>
  );
}
