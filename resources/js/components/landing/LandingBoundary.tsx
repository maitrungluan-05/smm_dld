import { Suspense, type ReactNode } from 'react';
import type { Locale } from '@/types/smm';
import { Skeleton } from '@/components/shared/RequestState';

export default function LandingBoundary({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <Suspense
      fallback={
        <main lang={locale} className="mx-auto max-w-3xl px-6 py-28">
          <Skeleton />
        </main>
      }
    >
      {children}
    </Suspense>
  );
}
