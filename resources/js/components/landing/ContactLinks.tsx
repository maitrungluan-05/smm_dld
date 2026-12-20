import { ArrowUpRight } from 'lucide-react';
import { contactLinks } from '@/config/site';

export function ContactLinks({ vi, buttons = false }: { vi: boolean; buttons?: boolean }) {
  return <>
    {contactLinks.map(({name,href}) => (
      <a key={name} href={href} target="_blank" rel="noreferrer"
        className={buttons ? 'action' : 'inline-flex items-center gap-1'}>
        {name === 'Telegram' && /_bot\/?$/i.test(href) ? (vi ? 'Bot Telegram' : 'Telegram bot') : name}
        <ArrowUpRight size={15} aria-hidden />
      </a>
    ))}
  </>;
}
