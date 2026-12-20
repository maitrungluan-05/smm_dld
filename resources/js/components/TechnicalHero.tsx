import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Check, Clipboard, Code2, Server, ShoppingBag } from 'lucide-react';
import type { Locale } from '@/types/smm';

const phrases = {
  vi: ['Hệ thống SMM đa nguồn', 'Website & Bot tự động', 'Tự động hóa quy trình', 'Dịch vụ số DLD'],
  en: ['Multi-Source SMM', 'Web & Bot Automation', 'Workflow Automation', 'DLD Digital Services'],
};

function Typewriter({ locale }: { locale: Locale }) {
  const words = phrases[locale];
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number;
    const start = () => {
      window.clearTimeout(timer);
      let index = 0;
      let length = words[0].length;
      let deleting = true;
      setText(words[0]);
      if (motion.matches) return;

      const tick = () => {
        const word = words[index];
        length += deleting ? -1 : 1;
        setText(word.slice(0, length));
        let delay = deleting ? 45 : 80;
        if (length === 0) {
          index = (index + 1) % words.length;
          deleting = false;
          delay = 300;
        } else if (length === word.length) {
          deleting = true;
          delay = 1800;
        }
        timer = window.setTimeout(tick, delay);
      };
      timer = window.setTimeout(tick, 1800);
    };
    start();
    motion.addEventListener('change', start);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener('change', start);
    };
  }, [words]);

  return <span className="grid min-h-[1.2em] leading-[1.2]">
    <span className="sr-only">{words[0]}</span>
    {words.map(word => <span key={word} aria-hidden="true" className="invisible col-start-1 row-start-1">{word}<span className="typing-caret" /></span>)}
    <span aria-hidden="true" className="col-start-1 row-start-1">{text}<span className="typing-caret" /></span>
  </span>;
}

const terminalTabs = [
  { id: 'api', label: 'API v2', endpoint: 'POST /api/v2/order', payload: '{\n  "service": 1042,\n  "quantity": 1000,\n  "currency": "VND"\n}', response: '{\n  "order": 84291,\n  "status": "Pending",\n  "charge": 45000\n}' },
  { id: 'webhook', label: 'Webhook', endpoint: 'POST /webhooks/order-status', payload: '{\n  "event": "order.completed",\n  "order_id": 84291\n}', response: '{\n  "received": true,\n  "synced_at": "2026-12-19T09:42:18Z"\n}' },
  { id: 'bot', label: 'Bot Status', endpoint: 'GET /automation/health', payload: '{\n  "worker": "telegram-bot",\n  "region": "ap-southeast"\n}', response: '{\n  "status": "healthy",\n  "queue": 0,\n  "uptime": "99.98%"\n}' },
];

export default function TechnicalHero({ locale }: { locale: Locale }) {
  const [activeTab, setActiveTab] = useState('api');
  const [copied, setCopied] = useState(false);
  const active = terminalTabs.find((tab) => tab.id === activeTab) ?? terminalTabs[0];
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${active.endpoint}\n${active.payload}\n${active.response}`);
    } catch { window.prompt("Copy", active.payload); return; }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return <section className="motion-enter grid min-w-0 gap-10 border-b border-white/10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
    <div><div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-zinc-500"><Server className="h-3.5 w-3.5" /> DLD Agency Media / Engineering</div><h1 className="mt-6 min-h-[1.2em] max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-zinc-100 sm:text-5xl lg:text-6xl">
      <Typewriter key={locale} locale={locale} />
    </h1><p className="mt-5 max-w-xl text-base leading-7 text-zinc-400">{locale === 'vi' ? 'DLD Agency Media thiết kế hệ thống SMM đa nguồn, sản phẩm web và công cụ tự động hóa có thể vận hành, đo lường và mở rộng.' : 'DLD Agency Media builds multi-provider SMM systems, web products and automation that can be operated, measured and scaled.'}</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/order" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-500 active:scale-[0.98]"><ShoppingBag className="h-4 w-4" />{locale === 'vi' ? 'Đặt đơn SMM' : 'Order SMM'}</Link><a href="#services" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-5 text-sm font-semibold text-zinc-300 transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.03] active:scale-[0.98]"><Code2 className="h-4 w-4" />{locale === 'vi' ? 'Dịch vụ Web & Bot' : 'Web & Bot services'}</a></div></div>

    <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#111113] shadow-2xl shadow-black/20"><div className="flex items-center justify-between border-b border-white/10 px-3 pt-2"><div className="relative flex flex-1"><span className="absolute bottom-0 h-px w-1/3 bg-blue-500 transition-transform" style={{transform: `translateX(${terminalTabs.indexOf(active)*100}%)`}} />{terminalTabs.map((tab) => <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`relative min-h-11 w-1/3 font-mono text-[11px] transition-colors duration-150 ${activeTab === tab.id ? 'text-zinc-100' : 'text-zinc-600 hover:text-zinc-300'}`}>{tab.label}</button>)}</div><button type="button" onClick={copy} className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 transition-colors duration-150 hover:bg-white/[0.05] hover:text-zinc-200 active:scale-[0.98]" aria-label="Copy terminal output">{copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Clipboard className="h-4 w-4" />}</button></div><div className="p-4 font-mono text-xs"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-zinc-300">{active.endpoint}</span><div className="flex gap-2"><span className="rounded-md bg-emerald-400/10 px-2 py-1 text-[10px] text-emerald-400">200 OK</span><span className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] tabular-nums text-zinc-500">84 ms</span></div></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-white/[0.08] bg-black/20 p-3"><div className="mb-2 text-[10px] uppercase tracking-wider text-zinc-600">request.json</div><pre className="overflow-x-auto whitespace-pre-wrap leading-5 text-zinc-400">{active.payload}</pre></div><div className="rounded-lg border border-white/[0.08] bg-black/20 p-3"><div className="mb-2 text-[10px] uppercase tracking-wider text-zinc-600">response.json</div><pre className="overflow-x-auto whitespace-pre-wrap leading-5 text-zinc-300">{active.response}</pre></div></div><div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-3 text-[10px] text-zinc-600"><span className="inline-flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> VND wallet sync</span><span className="tabular-nums">{locale === 'vi' ? 'Mô phỏng' : 'Simulation'}</span></div></div></div>
  </section>;
}
