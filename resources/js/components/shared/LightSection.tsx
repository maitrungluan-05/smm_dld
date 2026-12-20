import type { ReactNode } from 'react';
import { PageBackground } from './PageBackground';

export function LightSection({id, children, className}: {
  id: string;
  children: ReactNode;
  className: string;
}) {
  return (
    <section id={id} className="light-section relative isolate bg-surface">
      <PageBackground variant="app" gridStrength="faint" logos={0}/>
      <div className={'wrap ' + className}>{children}</div>
    </section>
  );
}
