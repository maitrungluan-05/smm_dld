import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { SharedPageProps } from '@/types/smm';

export function Toast() {
  const { flash, errors, locale } = usePage<SharedPageProps>().props;
  const message = flash?.error || flash?.success || Object.values(errors || {})[0];
  const [shown, setShown] = useState(true);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!message) return;
    setShown(true);
    const timer = setTimeout(() => setShown(false), 6000);
    return () => clearTimeout(timer);
  }, [message, flash, errors]);
  if (!message || !shown) return null;
  return (
    <motion.div
      role={flash?.success ? 'status' : 'alert'}
      initial={reduced ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed right-4 top-20 z-50 flex max-w-[min(90vw,420px)] items-center gap-4 rounded-xl border border-line border-l-4 border-l-accent bg-surface p-4 font-studio text-ink shadow-sm"
    >
      {message}
      <button aria-label={locale === 'vi' ? 'Đóng' : 'Close'} onClick={() => setShown(false)}>
        <X size={18} />
      </button>
    </motion.div>
  );
}
