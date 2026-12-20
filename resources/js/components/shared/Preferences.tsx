import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Moon, Sun } from 'lucide-react';
import type { SharedPageProps } from '@/types/smm';
import { PressButton } from '@/components/Motion';

export function Preferences() {
  const { locale } = usePage<SharedPageProps>().props;
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));
  function toggle() {
    document.documentElement.classList.toggle('dark', !dark);
    localStorage.setItem('dld-theme', dark ? 'light' : 'dark');
    setDark(!dark);
  }
  return (
    <>
      <div className="ml-auto flex items-center rounded-lg border border-line p-1">
        {(['vi', 'en'] as const).map((lang) => (
          <PressButton
            key={lang}
            aria-pressed={lang === locale}
            className="locale-button rounded-md px-2 py-1 text-[13px] font-semibold uppercase aria-pressed:bg-accent aria-pressed:text-on-accent"
            onClick={() =>
              lang !== locale && router.post('/locale', { locale: lang }, { preserveScroll: true })
            }
          >
            {lang}
          </PressButton>
        ))}
      </div>
      <PressButton
        className="p-2"
        aria-label={locale === 'vi' ? 'Giao diện tối' : 'Dark theme'}
        aria-pressed={dark}
        onClick={toggle}
      >
        {dark ? <Sun size={19} /> : <Moon size={19} />}
      </PressButton>
    </>
  );
}
