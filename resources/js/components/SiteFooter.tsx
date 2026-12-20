import { Link, usePage } from '@inertiajs/react';
import { Facebook, MapPin, MessageCircle, Send } from 'lucide-react';
import type { SharedPageProps } from '@/types/smm';

export default function SiteFooter({ compact = false }: { compact?: boolean }) {
  const { locale, auth } = usePage<SharedPageProps>().props;
  const vi = locale === 'vi';
  if (compact)
    return (
      <footer className="mt-10 border-t border-white/[0.08] py-6 text-center text-[13px] text-muted">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <span>© 2026 DLD AGENCY MEDIA</span>
          <Link href="/" className="hover:text-muted">
            {vi ? 'Trang chủ' : 'Home'}
          </Link>
          <Link href="/order" className="hover:text-muted">
            {vi ? 'Dịch vụ' : 'Services'}
          </Link>
          <a href="https://t.me/livediedld_bot" target="_blank" rel="noreferrer" className="hover:text-muted">
            @livediedld_bot
          </a>
        </div>
      </footer>
    );

  return (
    <footer className="mt-8 border-t border-white/[0.08] pt-12">
      <div className="grid gap-10 pb-12 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-[13px] font-black text-ink">
              DLD
            </span>
            <div>
              <div className="font-bold text-muted">DLD AGENCY MEDIA</div>
              <div className="text-[13px] text-muted">Dare — Lead — Deliver</div>
            </div>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
            {vi
              ? 'Hệ sinh thái dịch vụ số, truyền thông và tự động hóa dành cho cá nhân và doanh nghiệp.'
              : 'Digital services, media and automation for creators and businesses.'}
          </p>
          <p className="mt-4 flex items-center gap-2 text-[13px] text-muted">
            <MapPin className="h-4 w-4" />
            Quy Nhơn, Bình Định, Vietnam
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-muted">{vi ? 'Dịch vụ' : 'Services'}</h3>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <Link className="block hover:text-muted" href="/order">
              {vi ? 'Đặt đơn SMM' : 'Order SMM'}
            </Link>
            <a className="block hover:text-muted" href="/#services">
              {vi ? 'Thiết kế Website' : 'Website design'}
            </a>
            <a className="block hover:text-muted" href="/#services">
              Bot Telegram & Automation
            </a>
            <Link className="block hover:text-muted" href="/order">
              {vi ? 'Hỗ trợ Facebook thủ công' : 'Manual Facebook support'}
            </Link>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-muted">{vi ? 'Điều hướng' : 'Navigation'}</h3>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <Link className="block hover:text-muted" href="/">
              {vi ? 'Trang chủ' : 'Home'}
            </Link>
            <a className="block hover:text-muted" href="/#feedback">
              {vi ? 'Đánh giá' : 'Feedback'}
            </a>
            <Link className="block hover:text-muted" href={auth.user ? '/deposit' : '/login'}>
              {vi ? 'Nạp tiền VietQR' : 'Add funds'}
            </Link>
            <Link className="block hover:text-muted" href="/login">
              {vi ? 'Đăng nhập / Đăng ký' : 'Login / Register'}
            </Link>
            <span className="block">{vi ? 'Điều khoản & Bảo mật' : 'Terms & Privacy'}</span>
          </div>
        </div>
        <div id="contact">
          <h3 className="text-sm font-semibold text-muted">{vi ? 'Kết nối' : 'Connect'}</h3>
          <div className="mt-4 flex gap-2">
            <a
              aria-label="Facebook"
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] text-muted hover:border-white/[0.16] hover:text-muted"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              aria-label="Zalo"
              href="https://zalo.me/"
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] text-muted hover:border-white/[0.16] hover:text-muted"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
            <a
              aria-label="Telegram"
              href="https://t.me/livediedld_bot"
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] text-muted hover:border-white/[0.16] hover:text-muted"
            >
              <Send className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-5 text-sm text-muted">
            <div className="font-medium text-muted">Mai Trung Luân</div>
            <div>Founder & Developer</div>
            <a href="https://t.me/livediedld_bot" className="mt-2 block hover:text-muted">
              @livediedld_bot
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/[0.08] py-5 text-center text-[13px] text-muted">
        © 2026 DLD AGENCY MEDIA. All rights reserved.
      </div>
    </footer>
  );
}
