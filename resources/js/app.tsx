import { PageBoundary } from '@/components/shared/RequestState';
import './bootstrap';
import '../css/app.css';
import '../css/studio.css';
import { MotionConfig } from 'framer-motion';
import { NavigationMotion } from '@/components/Motion';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';

const savedTheme = localStorage.getItem('dld-theme');
document.documentElement.classList.toggle('dark', savedTheme === 'dark');

createInertiaApp({
  title: (title) => (title ? `${title} — DLD SMM` : 'DLD SMM'),
  resolve: (name) => {
    if (name === 'Admin/Dashboard') return import('./Pages/Admin/Dashboard').then((module) => module.default);
    const pages = import.meta.glob(
      ['./Pages/**/*.tsx', '!./Pages/Services/AgencyHome.tsx', '!./Pages/Admin/**'],
      { eager: true },
    ) as Record<string, { default: React.ComponentType }>;
    const page = pages[`./Pages/${name}.tsx`];
    if (!page) {
      throw new Error(`Inertia page not found: ${name}`);
    }
    return page;
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <MotionConfig reducedMotion="user">
        <NavigationMotion />
        <App {...props}>
          {({ Component, key, props: pageProps }) => (
            <PageBoundary key={key}>
              {React.createElement(Component as React.ComponentType<typeof pageProps>, pageProps)}
            </PageBoundary>
          )}
        </App>
      </MotionConfig>,
    );
  },
  progress: {
    color: 'var(--accent)',
  },
});
