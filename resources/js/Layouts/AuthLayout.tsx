import { useState, type ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { PressButton } from '@/components/Motion';
import { PageBackground } from '@/components/shared/PageBackground';
import { FadeIn } from '@/components/shared/FadeIn';
import { Toast } from '@/components/shared/Toast';
import { Preferences } from '@/components/shared/Preferences';
import WelcomePopupModal from '@/components/WelcomePopupModal';
import type { SharedPageProps } from '@/types/smm';
import '../../css/customer.css';

type AuthFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type: 'text' | 'email' | 'password';
  autoComplete: 'name' | 'email' | 'current-password' | 'new-password';
  autoFocus?: boolean;
  minLength?: number;
  matchValue?: string;
};

export function AuthField({
  id, label, value, onChange, error, type, autoComplete, autoFocus, minLength, matchValue,
}: AuthFieldProps) {
  const vi = usePage<SharedPageProps>().props.locale === 'vi';
  const [visible, setVisible] = useState(false);
  const [touched, setTouched] = useState(false);
  const [invalidEmail, setInvalidEmail] = useState(false);
  const password = type === 'password';
  const toggle = visible ? (vi ? 'Ẩn' : 'Hide') : (vi ? 'Hiện' : 'Show');
  const errorId = id + '-error';

  function validationMessage() {
    if (error) return error;
    if (!touched) return '';
    if (!value) return vi ? 'Vui lòng điền trường này.' : 'This field is required.';
    if (invalidEmail) return vi ? 'Nhập địa chỉ email hợp lệ.' : 'Enter a valid email address.';
    if (minLength && value.length < minLength) {
      return vi ? `Mật khẩu cần ít nhất ${minLength} ký tự.` : `Use at least ${minLength} characters.`;
    }
    if (matchValue !== undefined && value !== matchValue) {
      return vi ? 'Mật khẩu xác nhận không khớp.' : 'Passwords do not match.';
    }
    return '';
  }

  const message = validationMessage();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">{label}</label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={password && visible ? 'text' : type}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          minLength={minLength}
          required
          value={value}
          aria-invalid={Boolean(message)}
          aria-describedby={message ? errorId : undefined}
          onInvalid={() => setTouched(true)}
          onBlur={() => setTouched(true)}
          onChange={(event) => {
            setInvalidEmail(event.currentTarget.validity.typeMismatch);
            onChange(event.currentTarget.value);
          }}
        />
        {password && (
          <PressButton
            type="button"
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-muted hover:text-accent-text"
            aria-controls={id}
            aria-label={toggle + ' ' + label.toLowerCase()}
            title={toggle}
            onClick={() => setVisible((shown) => !shown)}
          >
            {visible ? <EyeOff size={19} aria-hidden /> : <Eye size={19} aria-hidden />}
          </PressButton>
        )}
      </div>
      {message && <p id={errorId} className="mt-1.5 text-[13px] text-danger" role="alert">{message}</p>}
    </div>
  );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { locale, activeAnnouncement } = usePage<SharedPageProps>().props;
  return (
    <div className="studio auth-layout min-h-screen bg-canvas font-studio text-ink" lang={locale}>
      <WelcomePopupModal announcement={activeAnnouncement} locale={locale} />
      <Toast />
      <header className="flex items-center gap-2 border-b border-line bg-surface px-gutter py-3">
        <Link href="/" className="text-2xl font-extrabold tracking-tighter">
          DLD<span className="text-accent">.</span>
        </Link>
        <Preferences />
      </header>
      <main className="relative isolate grid min-h-[calc(100dvh-70px)] grid-cols-1 place-items-center px-4 py-8 sm:py-12">
        <PageBackground variant="hero" gridStrength="normal" logos={6} />
        <FadeIn className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-sm sm:p-8">
          {children}
        </FadeIn>
      </main>
    </div>
  );
}
