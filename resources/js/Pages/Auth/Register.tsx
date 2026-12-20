import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppShell from '@/components/AppShell';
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
    <AppShell>
      <Head title={t.auth.registerBtn} />

      <div className="mx-auto mt-10 max-w-md rounded-xl border border-white/10 bg-[#111113] p-6">
        <h1 className="text-xl font-semibold text-white">{t.auth.registerTitle}</h1>
        <p className="mt-1 text-sm text-slate-400">{t.auth.registerSubtitle}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-[#C8CDD6]">
              {t.auth.name}
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoFocus
              value={form.data.name}
              onChange={(e) => form.setData('name', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
            />
            {form.errors.name && (
              <p className="mt-1 text-xs text-rose-400">{form.errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-[#C8CDD6]">
              {t.auth.email}
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={form.data.email}
              onChange={(e) => form.setData('email', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
            />
            {form.errors.email && (
              <p className="mt-1 text-xs text-rose-400">{form.errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-[#C8CDD6]">
              {t.auth.passwordMin}
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              value={form.data.password}
              onChange={(e) => form.setData('password', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
            />
            {form.errors.password && (
              <p className="mt-1 text-xs text-rose-400">{form.errors.password}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-password-confirm"
              className="block text-xs font-medium text-[#C8CDD6]"
            >
              {t.auth.passwordConfirm}
            </label>
            <input
              id="reg-password-confirm"
              type="password"
              required
              minLength={8}
              value={form.data.password_confirmation}
              onChange={(e) => form.setData('password_confirmation', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={form.processing}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {t.auth.registerBtn}
          </button>
        </form>

        <p className="mt-5 border-t border-white/10 pt-4 text-sm text-slate-400">
          {t.auth.hasAccount}{' '}
          <Link href="/login" className="font-medium text-white hover:underline">
            {t.auth.loginBtn}
          </Link>
        </p>
      </div>
    </AppShell>
  );
}
