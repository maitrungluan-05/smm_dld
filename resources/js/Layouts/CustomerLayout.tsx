import { Preferences } from '@/components/shared/Preferences';
import { PageBackground } from '@/components/shared/PageBackground';
import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link, router, usePage } from '@inertiajs/react';
import {
  House,
  ShoppingBag,
  ListOrdered,
  Wallet,
  Settings,
  LogOut,
  Menu,
  PanelLeft,
  ShieldCheck,
  X,
  Code2,
  MessagesSquare,
} from 'lucide-react';
import type { SharedPageProps } from '@/types/smm';
import WelcomePopupModal from '@/components/WelcomePopupModal';
import { OrderToast } from '@/components/Motion';
import '../../css/customer.css';

function sidebarPath(current: URL) {
  const view = current.pathname === '/order' ? current.searchParams.get('view') : null;
  return view ? '/order?view=' + view : current.pathname;
}

function SidebarIndicator() {
  const reduced = useReducedMotion();
  return (
    <motion.i
      aria-hidden
      className="rail-indicator"
      layoutId={reduced ? undefined : 'customer-sidebar-active'}
      transition={{ duration: reduced ? 0 : 0.25, ease: 'easeOut' }}
    />
  );
}

export default function CustomerLayout({
  children,
  variant = 'app',
}: {
  children: ReactNode;
  variant?: 'app' | 'none';
}) {
  const {
    url,
    props: { auth, locale, activeAnnouncement },
  } = usePage<SharedPageProps>();
  const vi = locale === 'vi';
  const [mini, setMini] = useState(() => localStorage.getItem('dld-mini') === '1');
  const [open, setOpen] = useState(false);
  const active = sidebarPath(new URL(url, window.location.origin));
  const [pending, setPending] = useState<string | null>(null);

  // Start the indicator before Inertia replaces the page and its sidebar.
  useEffect(() => {
    const start = router.on('start', ({ detail: { visit } }) => {
      if (visit.method === 'get') setPending(sidebarPath(visit.url));
    });
    const finish = router.on('finish', ({ detail: { visit } }) => {
      setPending((target) => target === sidebarPath(visit.url) ? null : target);
    });
    return () => { start(); finish(); };
  }, []);
  const links = [
    { href: '/', label: vi ? 'Trang chủ' : 'Home', icon: House },
    { href: '/order', label: vi ? 'Đặt đơn SMM' : 'Order SMM', icon: ShoppingBag },
    { href: '/orders', label: vi ? 'Đơn hàng' : 'Orders', icon: ListOrdered },
    { href: '/deposit', label: vi ? 'Nạp tiền VietQR' : 'Deposit', icon: Wallet },
    { href: '/order?view=manual', label: vi ? 'Dịch vụ thủ công' : 'Manual services', icon: ShieldCheck },
    { href: '/order?view=web', label: 'Web & Bot', icon: Code2 },
    { href: '/order?view=feedback', label: vi ? 'Đánh giá' : 'Reviews', icon: MessagesSquare },
    ...(auth.user?.is_admin ? [{ href: '/admin', label: 'Admin', icon: Settings }] : []),
  ];
  const highlighted = links.some(({ href }) => href === pending) ? pending : active;
  return (
    <div
      className={
        'studio isolate customer min-h-screen bg-canvas font-studio text-ink ' + (mini ? 'compact' : '')
      }
      lang={locale}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <PageBackground variant={variant} gridStrength="faint" logos={variant === 'app' ? 6 : 0} />
      <WelcomePopupModal announcement={activeAnnouncement} locale={locale} />
      <OrderToast />
      {open && (
        <button
          className="fixed inset-0 z-40 bg-overlay lg:hidden"
          aria-label={vi ? 'Đóng menu' : 'Close menu'}
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        id="customer-sidebar"
        className={
          'rail fixed inset-y-0 left-0 z-40 flex-col gap-4 overflow-auto border-r border-line bg-surface p-3 lg:flex ' +
          (open ? 'flex' : 'hidden')
        }
      >
        <div className="flex h-12 items-center justify-between px-2">
          <Link href="/" className="text-2xl font-extrabold tracking-tighter">
            DLD<span className="text-accent">.</span>
          </Link>
          <button className="lg:hidden" aria-label={vi ? 'Đóng menu' : 'Close menu'} onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <nav className="space-y-1">
          {links.map(({ label, icon: Icon, href }) => (
            <Link
              key={href}
              href={href}
              title={label}
              aria-label={label}
              aria-current={active === href ? 'page' : undefined}
              data-active={highlighted === href}
              onClick={() => setOpen(false)}
            >
              {highlighted === href && <SidebarIndicator />}
              <Icon size={20} aria-hidden />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        {!auth.user && (
          <div className="mt-auto grid gap-3 text-center sm:hidden">
            <Link href="/login">{vi ? 'Đăng nhập' : 'Login'}</Link>
            <Link href="/register" className="primary">
              {vi ? 'Đăng ký' : 'Register'}
            </Link>
          </div>
        )}
        {auth.user && (
          <button
            className="mt-auto flex items-center gap-3 p-3"
            title={vi ? 'Đăng xuất' : 'Sign out'}
            onClick={() => router.post('/logout')}
          >
            <LogOut size={19} />
            <span>{vi ? 'Đăng xuất' : 'Sign out'}</span>
          </button>
        )}
      </aside>
      <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-line bg-surface px-3 sm:px-6">
        <button aria-label="Menu" aria-controls="customer-sidebar" aria-expanded={open} className="lg:hidden" onClick={() => setOpen(true)}>
          <Menu size={21} />
        </button>
        <button
          className="hidden lg:block"
          aria-controls="customer-sidebar"
          aria-label={mini ? (vi ? 'Mở rộng thanh bên' : 'Expand sidebar') : (vi ? 'Thu gọn thanh bên' : 'Collapse sidebar')}
          aria-expanded={!mini}
          onClick={() => {
            localStorage.setItem('dld-mini', mini ? '0' : '1');
            setMini(!mini);
          }}
        >
          <PanelLeft size={20} />
        </button>
        <b>DLD SMM Studio</b>
        <Preferences />
        {!auth.user && (
          <div className="hidden items-center gap-3 sm:flex">
            <Link href="/login" className="text-sm font-medium">
              {vi ? 'Đăng nhập' : 'Login'}
            </Link>
            <Link href="/register" className="primary">
              {vi ? 'Đăng ký' : 'Register'}
            </Link>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-[1440px] px-4 pb-32 pt-5 sm:px-6 lg:pb-8">{children}</main>
    </div>
  );
}
