import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppShell from '@/components/AppShell';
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
    <AppShell>
      <Head title={t.auth.loginBtn} />

      <div className="mx-auto mt-10 max-w-md rounded-xl border border-white/10 bg-[#111113] p-6">
        <h1 className="text-xl font-semibold text-white">{t.auth.loginTitle}</h1>
        <p className="mt-1 text-sm text-slate-400">{t.auth.loginSubtitle}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-[#C8CDD6]">
              {t.auth.email}
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoFocus
              value={form.data.email}
              onChange={(e) => form.setData('email', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
            />
            {form.errors.email && (
              <p className="mt-1 text-xs text-rose-400">{form.errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-[#C8CDD6]">
              {t.auth.password}
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={form.data.password}
              onChange={(e) => form.setData('password', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-400">
            <input
              type="checkbox"
              checked={form.data.remember}
              onChange={(e) => form.setData('remember', e.target.checked)}
              className="rounded-xl border-white/10 bg-[#111113]"
            />
            {t.auth.remember}
          </label>

          <button
            type="submit"
            disabled={form.processing}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {t.auth.loginBtn}
          </button>
        </form>

        <p className="mt-5 border-t border-white/10 pt-4 text-sm text-slate-400">
          {t.auth.noAccount}{' '}
          <Link href="/register" className="font-medium text-white hover:underline">
            {t.auth.registerBtn}
          </Link>
        </p>
      </div>
    </AppShell>
  );
}
