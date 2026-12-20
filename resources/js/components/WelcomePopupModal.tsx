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
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
    >
      <div className="w-full max-w-lg rounded-md border border-line bg-surface p-6 text-ink">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <h2 id="welcome-popup-title" className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.popup.close}
            className="rounded-xl border border-line p-1 text-muted hover:border-accent hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {announcement.image_url && (
          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
            <img
              src={announcement.image_url}
              loading="lazy"
              alt={title}
              className="max-h-56 w-full object-cover"
            />
          </div>
        )}

        <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink">{content}</div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={handleHideToday}
            className="text-[13px] font-medium text-muted hover:text-ink underline-offset-4 hover:underline"
          >
            {t.popup.hideToday}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink hover:border-accent hover:bg-accent-soft"
            >
              {t.popup.close}
            </button>
            {announcement.button_text && announcement.button_url && (
              <a
                href={announcement.button_url}
                onClick={handleClose}
                className="rounded-xl bg-accent px-4 py-1.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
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
