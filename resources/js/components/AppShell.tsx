import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
  AlertCircle, CheckCircle2, ChevronDown, Clock, Code2, Home, Languages,
  LogOut, MessageSquareText, Moon, QrCode, ShoppingBag, SlidersHorizontal, Sun, UserRound,
} from 'lucide-react';
import WelcomePopupModal from '@/components/WelcomePopupModal';
import { OrderToast } from '@/components/Motion';
import { useTranslations } from '@/i18n/translations';
import type { Locale, SharedPageProps } from '@/types/smm';
import { formatVnd } from '@/utils/format';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { auth, flash, locale, activeAnnouncement } = usePage<SharedPageProps>().props;
  const t = useTranslations(locale);
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const [accountOpen, setAccountOpen] = useState(false);
  const [activeHash, setActiveHash] = useState(typeof window !== 'undefined' ? window.location.hash : '');
  const [isDark, setIsDark] = useState(() => typeof document === 'undefined' || document.documentElement.classList.contains('dark'));
  const user = auth?.user;

  const switchLocale = (next: Locale) => next !== locale && router.post('/locale', { locale: next }, { preserveScroll: true });
  useEffect(() => {
    const updateHash = () => setActiveHash(window.location.hash);
    window.addEventListener('hashchange', updateHash);
    if (currentPath !== '/') return () => window.removeEventListener('hashchange', updateHash);
    const sections = ['services', 'feedback'].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveHash(`#${visible.target.id}`);
      else if (window.scrollY < 240) setActiveHash('');
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0.15, 0.4] });
    sections.forEach((section) => observer.observe(section));
    return () => { observer.disconnect(); window.removeEventListener('hashchange', updateHash); };
  }, [currentPath]);

  const activeHref = currentPath === '/'
    ? (activeHash === '#services' ? '/#services' : activeHash === '#feedback' ? '/#feedback' : '/')
    : currentPath;
  const isActive = (href: string) => href !== '/login' && href === activeHref;
  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    localStorage.setItem('dld-theme', nextDark ? 'dark' : 'light');
  };
  const desktopNav = [
    { href: '/', vi: 'Trang chủ', en: 'Home', icon: Home, show: true },
    { href: '/order', vi: 'Đặt đơn SMM', en: 'Order SMM', icon: ShoppingBag, show: true },
    { href: '/orders', vi: 'Đơn hàng', en: 'Orders', icon: Clock, show: Boolean(user) },
    { href: '/#services', vi: 'Dịch vụ Web & Bot', en: 'Web & Bot', icon: Code2, show: true },
    { href: '/#feedback', vi: 'Đánh giá', en: 'Feedback', icon: MessageSquareText, show: true },
    { href: user ? '/deposit' : '/login', vi: 'Nạp tiền VietQR', en: 'Add funds', icon: QrCode, show: true },
    { href: '/admin', vi: 'Quản trị', en: 'Admin', icon: SlidersHorizontal, show: Boolean(user?.is_admin) },
  ].filter((item) => item.show);

  const AccountMenu = () => user ? <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-2xl border border-white/[0.08] bg-[#111113] p-2 shadow-2xl shadow-black/40">
    <div className="border-b border-white/[0.08] px-3 py-2"><div className="truncate text-sm font-semibold text-zinc-100">{user.name}</div><div className="truncate text-xs text-zinc-500">{user.email}</div></div>
    <Link href="/deposit" className="mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-zinc-300 hover:bg-white/[0.05]"><QrCode className="h-4 w-4" />{locale === 'vi' ? 'Nạp tiền VietQR' : 'Add funds'}</Link>
    <Link href="/orders" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-zinc-300 hover:bg-white/[0.05]"><Clock className="h-4 w-4" />{locale === 'vi' ? 'Đơn hàng của tôi' : 'My orders'}</Link>
    {user.is_admin && <Link href="/admin" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-blue-400 hover:bg-white/[0.05]"><SlidersHorizontal className="h-4 w-4" />{locale === 'vi' ? 'Quản trị' : 'Admin'}</Link>}
    <button type="button" onClick={() => router.post('/logout')} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-zinc-400 hover:bg-white/[0.05] hover:text-white"><LogOut className="h-4 w-4" />{t.nav.logout}</button>
  </div> : null;

  const AuthControls = () => <div className="auth-strip flex items-center gap-2">
    <div className="flex items-center rounded-xl border border-white/[0.08] bg-white/[0.03] p-1"><Languages className="mx-1 hidden h-4 w-4 text-zinc-500 sm:block" />{(['vi', 'en'] as Locale[]).map((lang) => <button key={lang} type="button" onClick={() => switchLocale(lang)} className={`min-h-8 rounded-lg px-2 text-[11px] font-bold uppercase transition-all duration-150 ${locale === lang ? 'bg-blue-600 text-white' : 'text-zinc-500 hover:text-zinc-200'}`}>{lang}</button>)}</div>
    <button type="button" onClick={toggleTheme} aria-label={isDark ? 'Use light theme' : 'Use dark theme'} className="grid h-11 w-11 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-all duration-150 hover:text-zinc-100 active:scale-[0.97]">{isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
    {!user ? <><Link href="/login" className="inline-flex min-h-11 items-center rounded-xl border border-white/[0.1] px-3 text-xs font-semibold text-zinc-200 transition-all duration-150 hover:border-white/[0.2] hover:bg-white/[0.04] active:scale-[0.97]">{t.nav.login}</Link><Link href="/register" className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white transition-all duration-150 hover:bg-blue-500 active:scale-[0.97]">{t.nav.register}</Link></> : <div className="relative"><button type="button" onClick={() => setAccountOpen((open) => !open)} className="flex min-h-11 items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-2.5 transition-all duration-150 hover:border-white/[0.18] active:scale-[0.97]"><span className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-800 text-xs font-bold text-zinc-200">{user.name.slice(0, 1).toUpperCase()}</span><span className="block text-left font-mono"><span className="block max-w-24 truncate text-xs font-semibold text-zinc-100">{user.name}</span><span className="block text-[10px] font-semibold tabular-nums text-emerald-400">{formatVnd(user.balance_vnd)}</span></span><ChevronDown className="h-3.5 w-3.5 text-zinc-500" /></button>{accountOpen && <AccountMenu />}</div>}
  </div>;

  const bottomNav = [
    { href: '/', label: locale === 'vi' ? 'Trang chủ' : 'Home', icon: Home, show: true },
    { href: '/order', label: locale === 'vi' ? 'Đặt đơn' : 'Order', icon: ShoppingBag, show: true },
    { href: user ? '/orders' : '/login', label: locale === 'vi' ? 'Đơn hàng' : 'Orders', icon: Clock, show: true },
    { href: user ? '/deposit' : '/login', label: locale === 'vi' ? 'Nạp tiền' : 'Deposit', icon: QrCode, show: true },
  ];

  return <div className="min-h-screen text-zinc-100">
    <WelcomePopupModal announcement={activeAnnouncement} locale={locale} />
    {currentPath === '/orders' && <OrderToast/>}
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-white/[0.08] bg-[#09090B] lg:block">
      <Link href="/" className="flex h-16 items-center gap-3 border-b border-white/[0.08] px-5"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-xs font-black text-white">DLD</span><div><div className="text-sm font-bold text-zinc-100">DLD AGENCY</div><div className="text-[10px] uppercase tracking-wider text-zinc-600">Media</div></div></Link>
      <nav className="space-y-1 p-3">{desktopNav.map((item) => { const Icon = item.icon; const active = isActive(item.href); return <Link key={item.href} aria-current={active ? 'page' : undefined} href={item.href} className={`relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150 active:scale-[0.98] ${active ? 'bg-white/[0.05] font-medium text-zinc-100' : 'font-medium text-zinc-500 hover:bg-white/[0.03] hover:text-zinc-200'}`}>{active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-blue-500" />}<Icon className="h-4 w-4" />{locale === 'vi' ? item.vi : item.en}</Link>; })}</nav>
    </aside>

    <div className="min-h-screen pb-24 lg:pb-0 lg:pl-60">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090B]/95 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-xs font-black text-white">DLD</span><span className="hidden text-xs font-bold text-zinc-100 sm:block">AGENCY MEDIA</span></Link>
        <div className="hidden min-w-0 lg:block"><div className="text-xs font-semibold text-zinc-300">{currentPath === '/order' ? (locale === 'vi' ? 'Trung tâm đặt dịch vụ' : 'Service order hub') : 'Dare · Lead · Deliver'}</div><div className="mt-0.5 text-[11px] text-zinc-600">DLD Agency Media</div></div>
        <AuthControls />
      </div></header>

      {(flash?.success || flash?.error) && <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">{flash.success && <div className="flex gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300"><CheckCircle2 className="h-5 w-5" />{flash.success}</div>}{flash.error && <div className="flex gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-300"><AlertCircle className="h-5 w-5" />{flash.error}</div>}</div>}
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:py-7">{children}</main>
    </div>

    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#111113]/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden"><div className="mx-auto grid max-w-lg grid-cols-5">{bottomNav.map((item) => { const Icon = item.icon; const active = item.href !== '/login' && item.href === currentPath; return <Link key={item.label} href={item.href} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] transition-all duration-150 active:scale-[0.97] ${active ? 'text-blue-400' : 'text-zinc-500'}`}><Icon className="h-5 w-5" /><span>{item.label}</span></Link>; })}<button type="button" onClick={() => user ? setAccountOpen((open) => !open) : router.visit('/login')} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] text-zinc-500 active:scale-[0.97]"><UserRound className="h-5 w-5" /><span>{locale === 'vi' ? 'Tài khoản' : 'Account'}</span></button></div></nav>
  </div>;
}
