import { useState,type ReactNode } from 'react';
import { Link,router,usePage } from '@inertiajs/react';
import { House,ShoppingBag,ListOrdered,Wallet,Settings,LogOut,Menu,PanelLeft,Sun,Moon,X,Code2,MessagesSquare } from 'lucide-react';
import type { SharedPageProps } from '@/types/smm';
import WelcomePopupModal from '@/components/WelcomePopupModal';
import { OrderToast } from '@/components/Motion';
import '../../css/customer.css';

export default function CustomerLayout({children}:{children:ReactNode}){
  const {url,props:{auth,locale,activeAnnouncement}}=usePage<SharedPageProps>();
  const vi=locale==='vi';
  const [mini,setMini]=useState(localStorage.getItem('dld-mini')==='1');
  const [open,setOpen]=useState(false);
  const [dark,setDark]=useState(document.documentElement.classList.contains('dark'));
  const links=[
    {href:'/',label:vi?'Trang chủ':'Home',icon:House},
    {href:'/order',label:vi?'Đặt đơn SMM':'Order SMM',icon:ShoppingBag},
    {href:'/orders',label:vi?'Đơn hàng':'Orders',icon:ListOrdered},
    {href:'/deposit',label:vi?'Nạp tiền VietQR':'Deposit',icon:Wallet},
    {href:'/#services',label:'Web & Bot',icon:Code2},
    {href:'/#feedback',label:vi?'Đánh giá':'Reviews',icon:MessagesSquare},
    ...(auth.user?.is_admin?[{href:'/admin',label:'Admin',icon:Settings}]:[]),
  ];
  return <div className={'studio customer min-h-screen bg-canvas font-studio text-ink '+(mini?'compact':'')} lang={locale} onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
    <WelcomePopupModal announcement={activeAnnouncement} locale={locale}/>
    <OrderToast/>
    {open && <button className="fixed inset-0 z-40 bg-black/30 lg:hidden" aria-label="Close" onClick={()=>setOpen(false)}/>}
    <aside className={'rail fixed inset-y-0 left-0 z-40 flex-col gap-4 overflow-auto border-r border-line bg-surface p-3 lg:flex '+(open?'flex':'hidden')}>
      <div className="flex h-12 items-center justify-between px-2">
        <Link href="/" className="text-2xl font-extrabold tracking-tighter">DLD<span className="text-accent">.</span></Link>
        <button className="lg:hidden" aria-label="Close" onClick={()=>setOpen(false)}><X/></button>
      </div>
      <nav className="space-y-1">{links.map(({label,icon:Icon,href})=>
        <Link key={href} href={href} title={label} aria-label={label} aria-current={url.split('?')[0]===href?'page':undefined} onClick={()=>setOpen(false)}><Icon size={20}/><span>{label}</span></Link>)}</nav>
      {auth.user && <button className="mt-auto flex items-center gap-3 p-3" title={vi?'Đăng xuất':'Sign out'} onClick={()=>router.post('/logout')}><LogOut size={19}/><span>{vi?'Đăng xuất':'Sign out'}</span></button>}
    </aside>
    <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-line bg-surface px-3 sm:px-6">
      <button aria-label="Menu" className="lg:hidden" onClick={()=>setOpen(true)}><Menu size={21}/></button>
      <button className="hidden lg:block" aria-label={vi?'Thu gọn thanh bên':'Toggle sidebar'} aria-expanded={!mini} onClick={()=>{localStorage.setItem('dld-mini',mini?'0':'1');setMini(!mini)}}><PanelLeft size={20}/></button>
      <b className="hidden sm:block">DLD SMM Studio</b>
      <div className="ml-auto flex items-center rounded-lg border border-line p-1">{(['vi','en'] as const).map(lang=>
        <button key={lang} aria-pressed={lang===locale} className="rounded-md px-2 py-1 text-[13px] font-semibold uppercase aria-pressed:bg-accent aria-pressed:text-[color:var(--on-accent)]" onClick={()=>lang!==locale&&router.post('/locale',{locale:lang},{preserveScroll:true})}>{lang}</button>)}</div>
      <button className="p-2" aria-label={vi?'Giao diện tối':'Dark theme'} aria-pressed={dark} onClick={()=>{document.documentElement.classList.toggle('dark',!dark);localStorage.setItem('dld-theme',dark?'light':'dark');setDark(!dark)}}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button>
      {!auth.user && <><Link href="/login" className="text-sm font-medium">{vi?'Đăng nhập':'Login'}</Link><Link href="/register" className="primary">{vi?'Đăng ký':'Register'}</Link></>}
    </header>
    <main className="mx-auto max-w-[1440px] px-4 pb-32 pt-5 sm:px-6 lg:pb-8">{children}</main>
  </div>;
}
