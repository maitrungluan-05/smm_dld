import { Component, Suspense, type ReactNode, useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import type { SharedPageProps } from '@/types/smm';
import { AlertCircle } from 'lucide-react';

export function Skeleton() {
  return (
    <div
      className="grid gap-3 rounded-xl border border-line bg-surface p-5"
      role="progressbar"
      aria-label="Loading"
    >
      {[70, 45, 90].map((width) => (
        <div
          key={width}
          style={{ width: width + '%' }}
          className="h-3 motion-safe:animate-pulse rounded-md bg-line"
        />
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void } = {}) {
  const vi = usePage<SharedPageProps>().props.locale === 'vi';
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-5 text-ink"
    >
      <AlertCircle className="text-danger" size={20} />
      <span>{vi ? 'Không tải được dữ liệu.' : 'Unable to load data.'}</span>
      <button
        type="button"
        className="font-semibold text-accent-text"
        onClick={onRetry ?? (() => window.location.reload())}
      >
        {vi ? 'Tải lại' : 'Reload'}
      </button>
    </div>
  );
}

export function ListState({
  children,
  loading,
  failed,
}: {
  children: ReactNode;
  loading?: boolean;
  failed?: boolean;
}) {
  if (failed) return <ErrorState />;
  if (loading) return <Skeleton />;
  return (
    <PageBoundary>
      <Suspense fallback={<Skeleton />}>{children}</Suspense>
    </PageBoundary>
  );
}

export class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <ErrorState /> : this.props.children;
  }
}

// Inertia delivers each page's collections together. Keep the current forms mounted during a visit.
export function RequestState() {
  const [state, setState] = useState<'ready' | 'pending' | 'failed'>('ready');
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const fail = () => {
      clearTimeout(timer);
      setState('failed');
    };
    const stop = [
      router.on('start', () => {
        clearTimeout(timer);
        setState('ready');
        timer = setTimeout(() => setState('pending'), 180);
      }),
      router.on('invalid', fail),
      router.on('exception', fail),
      router.on('finish', () => {
        clearTimeout(timer);
        setState((v) => (v === 'pending' ? 'ready' : v));
      }),
    ];
    return () => {
      clearTimeout(timer);
      stop.forEach((unsubscribe) => unsubscribe());
    };
  }, []);
  return state === 'ready' ? null : (
    <div className="fixed inset-x-4 top-20 z-50 mx-auto max-w-xl">
      {state === 'pending' ? <Skeleton /> : <ErrorState />}
    </div>
  );
}
