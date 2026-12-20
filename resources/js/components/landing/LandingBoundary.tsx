import { Component, Suspense, type ReactNode } from 'react';
import type { Locale } from '@/types/smm';

export default class LandingBoundary extends Component<{ locale: Locale; children: ReactNode }> {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        const vi = this.props.locale === 'vi';
        if (this.state.failed)
            return (
                <main role="alert" className="mx-auto max-w-xl p-8">
                    <p>{vi ? 'Không tải được trang dịch vụ.' : 'Could not load the service page.'}</p>
                    <a className="inline-block py-4 underline" href="/">
                        {vi ? 'Tải lại' : 'Reload'}
                    </a>
                </main>
            );
        return (
            <Suspense
                fallback={
                    <div role="status" className="mx-auto max-w-3xl space-y-6 px-6 py-28">
                        <span className="sr-only">{vi ? 'Đang tải dịch vụ' : 'Loading services'}</span>
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-14 animate-pulse rounded-xl bg-current opacity-10"
                            />
                        ))}
                    </div>
                }
            >
                {this.props.children}
            </Suspense>
        );
    }
}
