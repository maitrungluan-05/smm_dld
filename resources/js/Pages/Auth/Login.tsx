import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AuthLayout, { AuthField } from '@/Layouts/AuthLayout';
import { PressButton } from '@/components/Motion';
import { useTranslations } from '@/i18n/translations';
import type { SharedPageProps } from '@/types/smm';

export default function Login() {
  const { locale } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);

  const form = useForm({
    email: '',
    password: '',
    remember: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/login');
  };

  return (
    <AuthLayout>
      <Head title={t.auth.loginBtn} />

      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{t.auth.loginTitle}</h1>
        <p className="mt-1 text-sm text-muted">{t.auth.loginSubtitle}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <AuthField
            id="login-email"
            label={t.auth.email}
            type="email"
            autoComplete="email"
            autoFocus
            value={form.data.email}
            error={form.errors.email}
            onChange={(value) => {
              form.clearErrors('email');
              form.setData('email', value);
            }}
          />

          <AuthField
            id="login-password"
            label={t.auth.password}
            type="password"
            autoComplete="current-password"
            value={form.data.password}
            error={form.errors.password}
            onChange={(value) => {
              form.clearErrors('password');
              form.setData('password', value);
            }}
          />

          <label className="flex items-center gap-2 text-[13px] text-muted">
            <input
              type="checkbox"
              checked={form.data.remember}
              onChange={(e) => form.setData('remember', e.target.checked)}
              className="rounded-xl border-line bg-surface"
            />
            {t.auth.remember}
          </label>

          <PressButton
            type="submit"
            disabled={form.processing}
            aria-busy={form.processing}
            className="primary w-full disabled:opacity-50"
          >
            {form.processing ? (locale === 'vi' ? 'Đang xử lý…' : 'Please wait…') : t.auth.loginBtn}
          </PressButton>
        </form>

        <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
          {t.auth.noAccount}{' '}
          <Link href="/register" className="font-medium text-accent-text hover:underline">
            {t.auth.registerBtn}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
