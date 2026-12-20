import { site } from '@/config/site';
import { landingDescription } from '@/i18n/translations';
import { ContactLinks } from '@/components/landing/ContactLinks';
import { InkSection } from '@/components/shared/InkSection';
import { useState, type ReactNode } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import WelcomePopupModal from '@/components/WelcomePopupModal';
import type { SharedPageProps } from '@/types/smm';
import { CountUp } from '@/components/Motion';
import '../../css/studio.css';

export function MarketingHero({ children }: { children: ReactNode }) {
  return (
    <InkSection className="grid grid-cols-1 items-center gap-9 py-10 lg:grid-cols-2 lg:gap-14 lg:py-16">
      {children}
    </InkSection>
  );
}

export default function MarketingLayout({ children }: { children: ReactNode }) {
  const { auth, locale, activeAnnouncement, flash, approvedFeedbacks } = usePage<SharedPageProps>().props;
  const vi = locale === 'vi';
  const user = auth.user;
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));
  function toggle() {
    document.documentElement.classList.toggle('dark', !dark);
    localStorage.setItem('dld-theme', dark ? 'light' : 'dark');
    setDark(!dark);
  }
  const links = [
    ['#prices', vi ? 'Bảng giá' : 'Pricing'],
    ['#services', vi ? 'Dịch vụ' : 'Services'],
    ['#work', vi ? 'Sản phẩm' : 'Work'],
    ...(Array.isArray(approvedFeedbacks) && approvedFeedbacks.length ? [['#feedback', vi ? 'Đánh giá' : 'Reviews']] : []),
    ['#faq', 'FAQ'],
  ];
  const brand = (
    <a href="/" className="flex items-center gap-2">
      <span className="text-[28px] font-extrabold tracking-[-.075em]">
        DLD<span className="text-accent">.</span>
      </span>
      <span className="hidden text-[13px] font-bold uppercase leading-tight tracking-widest sm:block">
        Agency
        <br />
        Media
      </span>
    </a>
  );
  return (
    <div lang={locale} className="studio marketing min-h-screen bg-canvas font-studio text-ink">
      <WelcomePopupModal announcement={activeAnnouncement} locale={locale} />
      <header className="sticky top-0 z-40 border-b border-line bg-canvas">
        <div className="wrap flex h-[72px] items-center justify-between gap-2 text-sm font-medium">
          {brand}
          <nav className="hidden gap-6 lg:flex">
            {links.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center">
            <button
              className="h-11 w-11"
              aria-label={vi ? 'Switch to English' : 'Chuyển sang tiếng Việt'}
              onClick={() => router.post('/locale', { locale: vi ? 'en' : 'vi' }, { preserveScroll: true })}
            >
              {vi ? 'EN' : 'VI'}
            </button>
            <button
              className="grid h-11 w-11 place-items-center"
              onClick={toggle}
              aria-pressed={dark}
              aria-label={vi ? 'Chế độ tối' : 'Dark mode'}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link className="action" href={user ? '/deposit' : '/login'}>
              {user ? <CountUp value={Number(user.balance_vnd)} suffix="đ" /> : vi ? 'Đăng nhập' : 'Sign in'}
            </Link>
            <button
              aria-expanded={open}
              aria-label="Menu"
              className="grid h-11 w-11 place-items-center"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav
            onClick={() => setOpen(false)}
            className="absolute inset-x-0 top-full max-h-[75vh] overflow-auto border-y border-line bg-surface"
          >
            <div className="wrap grid py-3 text-sm [&>*]:py-3">
              {links.map(([href, label]) => (
                <a key={href} href={href} className="lg:hidden">
                  {label}
                </a>
              ))}
              <Link href="/order">{vi ? 'Đặt đơn' : 'Order'}</Link>
              {user ? (
                <>
                  <Link href="/orders">
                    {user.name} · {vi ? 'Đơn hàng' : 'Orders'}
                  </Link>
                  <Link href="/deposit">{vi ? 'Nạp tiền' : 'Deposit'}</Link>
                  {user.is_admin && <Link href="/admin">Admin</Link>}
                  <button className="text-left" onClick={() => router.post('/logout')}>
                    {vi ? 'Đăng xuất' : 'Sign out'}
                  </button>
                </>
              ) : (
                <Link href="/register">{vi ? 'Đăng ký' : 'Register'}</Link>
              )}
            </div>
          </nav>
        )}
      </header>
      <main className="wrap">
        {(flash?.error || flash?.success) && (
          <p role="status" className="pt-4">
            {flash.error || flash.success}
          </p>
        )}
        {children}
      </main>
      <InkSection as="footer" className="text-sm" logos={6}>
        <div className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            {brand}
            <p className="mt-4 max-w-xs leading-6 text-muted">{landingDescription[locale]}</p>
          </div>
          <nav className="footer-links">
            <h3>{vi ? 'Dịch vụ' : 'Services'}</h3>
            <Link href="/order">{vi ? 'Đặt đơn SMM' : 'SMM orders'}</Link>
            <Link href="/order?view=manual">{vi ? 'Dịch vụ thủ công' : 'Manual services'}</Link>
            <Link href="/order?view=web">Web & Bot</Link>
            <a href="#prices">{vi ? 'Bảng giá' : 'Pricing'}</a>
          </nav>
          <nav className="footer-links">
            <h3>{site.policyUrl.trim() ? (vi ? 'Hỗ trợ & chính sách' : 'Support & policies') : (vi ? 'Hỗ trợ' : 'Support')}</h3>
            <a href="#faq">{vi ? 'Câu hỏi thường gặp' : 'FAQ'}</a>
            <Link href={user ? '/orders' : '/register'}>
              {user ? (vi ? 'Đơn hàng' : 'Orders') : vi ? 'Tạo tài khoản' : 'Register'}
            </Link>
            <Link href={user ? '/deposit' : '/login'}>{vi ? 'Nạp tiền VietQR' : 'VietQR deposit'}</Link>
            {site.policyUrl.trim() && <a href={site.policyUrl}>{vi ? 'Chính sách' : 'Policies'}</a>}
          </nav>
          <address className="footer-links not-italic">
            <h3>{vi ? 'Liên hệ' : 'Contact'}</h3>
            <ContactLinks vi={vi} />
            {site.phone.trim() && <a href={'tel:' + site.phone.replace(/\s/g,'')}>{site.phone}</a>}
            {site.address.trim() && <span>{site.address}</span>}
            {site.hours.trim() && <span>{site.hours}</span>}
          </address>
        </div>
        <div className="border-t border-line py-5 text-[13px] text-muted">
          © {new Date().getFullYear()} DLD Agency Media
        </div>
      </InkSection>
    </div>
  );
}
