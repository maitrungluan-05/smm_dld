import type { ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Wallet } from 'lucide-react';
import { Count } from '@/components/Motion';
import type { SharedPageProps } from '@/types/smm';
import { InkCard } from './InkCard';

export function CustomerBanner({title, children}: {title: string; children?: ReactNode}) {
  const { component, props: {auth, locale} } = usePage<SharedPageProps>();
  const vi = locale === 'vi';
  return (
    <div className="customer-banner mb-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(292px,34%)]">
      <InkCard className="flex flex-col justify-center gap-1 px-5 py-4">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {children && <div className="text-sm text-muted">{children}</div>}
      </InkCard>
      <InkCard watermark="telegram" className="balance-card flex flex-wrap items-center gap-3 px-5 py-4">
        <div>
          <div className="flex items-center gap-2 text-[13px] text-muted">
            <Wallet size={16} aria-hidden/>{vi ? 'Số dư ví' : 'Balance'}
          </div>
          <strong className="text-2xl font-semibold tracking-tight">
            <Count value={Number(auth.user?.balance_vnd ?? 0)} suffix="đ" />
          </strong>
        </div>
        {component === 'Deposit/Index' ? (
          <a className="primary ml-auto" href="#deposit-amount">{vi ? 'Nạp tiền' : 'Deposit'}</a>
        ) : (
          <Link className="primary ml-auto" href={auth.user ? '/deposit' : '/login'}>
            {vi ? 'Nạp tiền' : 'Deposit'}
          </Link>
        )}
      </InkCard>
    </div>
  );
}
