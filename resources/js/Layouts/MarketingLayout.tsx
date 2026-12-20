import { useState, type ReactNode } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import WelcomePopupModal from '@/components/WelcomePopupModal';
import type { SharedPageProps } from '@/types/smm';
import { formatVnd } from '@/utils/format';
import '../../css/studio.css';

export default function MarketingLayout({ children }: { children: ReactNode }) {
    const { auth, locale, activeAnnouncement, flash } = usePage<SharedPageProps>().props;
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
        ['#feedback', vi ? 'Đánh giá' : 'Reviews'],
        ['#faq', 'FAQ'],
    ];
    const brand = (
        <a href="/" className="flex items-center gap-2">
            <span className="text-[28px] font-extrabold tracking-[-.075em]">
                DLD<span className="text-accent">.</span>
            </span>
            <span className="hidden text-[10px] font-bold uppercase leading-tight tracking-widest sm:block">
                Agency
                <br />
                Media
            </span>
        </a>
    );
    return (
        <div lang={locale} className="studio min-h-screen bg-canvas font-studio text-ink">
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
                            onClick={() =>
                                router.post(
                                    '/locale',
                                    { locale: vi ? 'en' : 'vi' },
                                    { preserveScroll: true },
                                )
                            }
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
                            {user ? formatVnd(user.balance_vnd) : vi ? 'Đăng nhập' : 'Sign in'}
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
            <footer className="border-t border-line bg-surface">
                <div className="wrap flex flex-wrap items-center justify-between gap-6 py-10 text-sm">
                    {brand}
                    <span>© {new Date().getFullYear()} DLD Agency Media</span>
                    <Link href="/order">{vi ? 'Đặt đơn' : 'Order'}</Link>
                    <Link href={user ? '/orders' : '/register'}>
                        {user ? (vi ? 'Đơn hàng' : 'Orders') : vi ? 'Tạo tài khoản' : 'Register'}
                    </Link>
                    <a href="https://t.me/livediedld_bot">Telegram</a>
                </div>
            </footer>
        </div>
    );
}
