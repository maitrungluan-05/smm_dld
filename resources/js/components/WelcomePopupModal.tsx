import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { ActiveAnnouncement, Locale } from '@/types/smm';
import { useTranslations } from '@/i18n/translations';

interface WelcomePopupModalProps {
  announcement: ActiveAnnouncement | null;
  locale: Locale;
}

export default function WelcomePopupModal({ announcement, locale }: WelcomePopupModalProps) {
  const t = useTranslations(locale);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!announcement) {
      setOpen(false);
      return;
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    const hideTodayKey = `dld_ann_hide_${announcement.id}_${todayKey}`;
    const sessionKey = `dld_ann_seen_${announcement.id}`;

    if (typeof window !== 'undefined') {
      if (window.localStorage.getItem(hideTodayKey) === '1') {
        return;
      }
      if (announcement.show_once_per_session && window.sessionStorage.getItem(sessionKey) === '1') {
        return;
      }
    }

    setOpen(true);
  }, [announcement]);

  if (!announcement || !open) {
    return null;
  }

  const handleClose = () => {
    if (typeof window !== 'undefined' && announcement.show_once_per_session) {
      window.sessionStorage.setItem(`dld_ann_seen_${announcement.id}`, '1');
    }
    setOpen(false);
  };

  const handleHideToday = () => {
    if (typeof window !== 'undefined') {
      const todayKey = new Date().toISOString().slice(0, 10);
      window.localStorage.setItem(`dld_ann_hide_${announcement.id}_${todayKey}`, '1');
      window.sessionStorage.setItem(`dld_ann_seen_${announcement.id}`, '1');
    }
    setOpen(false);
  };

  const title = locale === 'en' ? announcement.title_en : announcement.title_vi;
  const content = locale === 'en' ? announcement.content_en : announcement.content_vi;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
    >
      <div className="w-full max-w-lg rounded-md border border-white/10 bg-[#111113] p-6 text-white">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <h2 id="welcome-popup-title" className="text-lg font-semibold tracking-tight text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.popup.close}
            className="rounded-xl border border-white/10 p-1 text-slate-400 hover:border-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {announcement.image_url && (
          <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
            <img
              src={announcement.image_url}
              loading="lazy"
              alt={title}
              className="max-h-56 w-full object-cover"
            />
          </div>
        )}

        <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#C8CDD6]">
          {content}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={handleHideToday}
            className="text-xs font-medium text-slate-400 hover:text-[#C8CDD6] underline-offset-4 hover:underline"
          >
            {t.popup.hideToday}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-white/10 bg-[#111113] px-3.5 py-1.5 text-sm font-medium text-[#C8CDD6] hover:border-white/10 hover:bg-blue-500/10"
            >
              {t.popup.close}
            </button>
            {announcement.button_text && announcement.button_url && (
              <a
                href={announcement.button_url}
                onClick={handleClose}
                className="rounded-xl bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {announcement.button_text}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

