import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { router, usePage } from '@inertiajs/react';
import type { SharedPageProps } from '@/types/smm';
import { formatNumber } from '@/utils/format';
import { X } from 'lucide-react';

export function FadeIn({children,className=''}:{children:ReactNode;className?:string}) {
  const reduced=useReducedMotion();
  return <motion.div className={className} initial={reduced?false:{opacity:0,y:8}}
    whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.26}}>{children}</motion.div>;
}

export function Count({value,suffix=''}:{value:number;suffix?:string}) {
  const ref=useRef<HTMLSpanElement>(null);
  const visible=useInView(ref,{once:true});
  const reduced=useReducedMotion();
  useEffect(()=>{
    if(!visible || reduced) return;
    const controls=animate(0,value,{duration:.4,onUpdate:n=>{
      if(ref.current) ref.current.textContent=formatNumber(Math.round(n))+suffix;
    }});
    return ()=>controls.stop();
  },[visible,reduced,value,suffix]);
  return <span className="tabular-nums" ref={ref}>{formatNumber(value)}{suffix}</span>;
}

export function OrderToast(){
  const {flash,errors,locale}=usePage<SharedPageProps>().props;
  const message=flash?.error || flash?.success || Object.values(errors || {})[0];
  const [shown,setShown]=useState(true);
  useEffect(()=>{
    if(!message)return;
    setShown(true);
    const timer=setTimeout(()=>setShown(false),6000);
    return ()=>clearTimeout(timer);
  },[message,flash,errors]);
  if(!message || !shown)return null;
  return <motion.div role={flash?.success?'status':'alert'} initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} transition={{duration:.2}}
    className="fixed right-4 top-20 z-50 flex max-w-[min(90vw,420px)] items-center gap-4 rounded-xl border border-line border-l-4 border-l-accent bg-surface p-4 font-studio text-ink shadow-sm">
    {message}<button aria-label={locale==='vi'?'Đóng':'Close'} onClick={()=>setShown(false)}><X size={18}/></button>
  </motion.div>;
}

export function NavigationMotion(){
  const [busy,setBusy]=useState(false);
  const reduced=useReducedMotion();
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>;
    const start=router.on('start',()=>{clearTimeout(timer);timer=setTimeout(()=>setBusy(true),180)});
    const finish=router.on('finish',()=>{clearTimeout(timer);setBusy(false)});
    const navigate=router.on('navigate',()=>{
      if(!reduced) document.querySelector('main')?.animate([{opacity:.45},{opacity:1}],{duration:220});
    });
    return ()=>{clearTimeout(timer);start();finish();navigate()};
  },[reduced]);
  return busy?<div aria-busy="true" role="progressbar" aria-label="Loading" className="fixed inset-x-0 top-0 z-50 grid gap-3 border-b border-line bg-surface p-5">
    {[70,45].map(width=><div key={width} style={{width:width+'%'}} className="h-3 animate-pulse rounded-md bg-line"/>)}
  </div>:null;
}
