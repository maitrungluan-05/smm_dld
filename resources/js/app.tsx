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
    const pages = import.meta.glob(['./Pages/**/*.tsx', '!./Pages/Services/AgencyHome.tsx'], { eager: true }) as Record<
      string,
      { default: React.ComponentType }
    >;
    const page = pages[`./Pages/${name}.tsx`];
    if (!page) {
      throw new Error(`Inertia page not found: ${name}`);
    }
    return page;
  },
  setup({ el, App, props }) {
    createRoot(el).render(<MotionConfig reducedMotion="user"><NavigationMotion/><App {...props} /></MotionConfig>);
  },
  progress: {
    color: 'var(--accent)',
  },
});
