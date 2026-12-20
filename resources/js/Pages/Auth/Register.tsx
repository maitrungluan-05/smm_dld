import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AuthLayout, { AuthField } from '@/Layouts/AuthLayout';
import { PressButton } from '@/components/Motion';
import { useTranslations } from '@/i18n/translations';
import type { SharedPageProps } from '@/types/smm';

export default function Register() {
  const { locale } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);

  const form = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/register');
  };

  return (
    <AuthLayout>
      <Head title={t.auth.registerBtn} />

      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{t.auth.registerTitle}</h1>
        <p className="mt-1 text-sm text-muted">{t.auth.registerSubtitle}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <AuthField
            id="reg-name"
            label={t.auth.name}
            type="text"
            autoComplete="name"
            autoFocus
            value={form.data.name}
            error={form.errors.name}
            onChange={(value) => {
              form.clearErrors('name');
              form.setData('name', value);
            }}
          />

          <AuthField
            id="reg-email"
            label={t.auth.email}
            type="email"
            autoComplete="email"
            value={form.data.email}
            error={form.errors.email}
            onChange={(value) => {
              form.clearErrors('email');
              form.setData('email', value);
            }}
          />

          <AuthField
            id="reg-password"
            label={t.auth.passwordMin}
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={form.data.password}
            error={form.errors.password}
            onChange={(value) => {
              form.clearErrors('password');
              form.setData('password', value);
            }}
          />

          <AuthField
            id="reg-password-confirm"
            label={t.auth.passwordConfirm}
            type="password"
            autoComplete="new-password"
            minLength={8}
            matchValue={form.data.password}
            value={form.data.password_confirmation}
            error={form.errors.password_confirmation}
            onChange={(value) => {
              form.clearErrors('password_confirmation');
              form.setData('password_confirmation', value);
            }}
          />

          <PressButton
            type="submit"
            disabled={form.processing}
            aria-busy={form.processing}
            className="primary w-full disabled:opacity-50"
          >
            {form.processing ? (locale === 'vi' ? 'Đang xử lý…' : 'Please wait…') : t.auth.registerBtn}
          </PressButton>
        </form>

        <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
          {t.auth.hasAccount}{' '}
          <Link href="/login" className="font-medium text-accent-text hover:underline">
            {t.auth.loginBtn}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
