import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Bot, Check, PanelsTopLeft } from 'lucide-react';
import { contactLinks, site } from '@/config/site';
import { PressButton, Stagger } from '@/components/Motion';
import { CopyButton } from './CopyButton';

export default function WebBot({ vi }: { vi: boolean }) {
  const [kind, setKind] = useState<'web' | 'bot'>('web');
  const [project, setProject] = useState('');
  const [contact, setContact] = useState('');
  const [deadline, setDeadline] = useState('');
  const [draft, setDraft] = useState('');

  const services = [
    {
      id: 'web',
      icon: PanelsTopLeft,
      title: vi ? 'Website & quản trị' : 'Websites & admin tools',
      detail: vi
        ? 'Website bán hàng, quản lý đơn và phân quyền nhân viên.'
        : 'Storefronts, order management and team permissions.',
    },
    {
      id: 'bot',
      icon: Bot,
      title: vi ? 'Bot & tự động hóa' : 'Bots & automation',
      detail: vi
        ? 'Tiếp nhận yêu cầu, gửi thông báo và theo dõi tiến độ qua Telegram.'
        : 'Collect requests, send notifications and track progress through Telegram.',
    },
  ] as const;
  const selection = services.find((item) => item.id === kind)!;

  function compose(event: FormEvent) {
    event.preventDefault();
    setDraft(
      [
        (vi ? 'Mình cần báo giá cho ' : 'Please send a quote for ') + selection.title + '.',
        project.trim(),
        deadline.trim() && (vi ? 'Thời gian dự kiến: ' : 'Target date: ') + deadline.trim(),
        contact.trim() && (vi ? 'Liên hệ: ' : 'Contact: ') + contact.trim(),
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  return (
    <section className="space-y-6" aria-label="Web & Bot">
      <Stagger className="grid gap-4 md:grid-cols-2">
        {services.map(({ id, icon: Icon, title, detail }) => (
          <article
            key={id}
            className="interactive-card flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface"
          >
            {id === 'web' ? (
              <a
                href="/studio-order.webp"
                className="block aspect-[2/1] overflow-hidden border-b border-line"
              >
                <img
                  src="/studio-order.webp"
                  alt={vi ? 'Trang đặt đơn DLD SMM Studio' : 'DLD SMM Studio order screen'}
                  width="1280"
                  height="840"
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </a>
            ) : (
              <div className="grid aspect-[2/1] place-content-center justify-items-center gap-2 border-b border-line bg-accent-soft p-3">
                <Bot size={40} className="text-accent-text" aria-hidden />
                {site.contacts.telegram && (
                  <a
                    href={site.contacts.telegram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent-text"
                  >
                    {vi ? 'Mở bot Telegram' : 'Open Telegram bot'} <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            )}
            <div className="flex flex-1 flex-col items-start gap-3 p-5">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Icon size={20} />
                {title}
              </h3>
              <p className="mb-2 text-muted">{detail}</p>
              <PressButton
                aria-pressed={kind === id}
                className="mt-auto flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 font-medium aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
                onClick={() => {
                  setKind(id);
                  setDraft('');
                  document.getElementById('quote')?.scrollIntoView({ block: 'start' });
                }}
              >
                {kind === id && <Check size={16} />}
                {kind === id ? (vi ? 'Đã chọn' : 'Selected') : vi ? 'Chọn để báo giá' : 'Choose for quote'}
              </PressButton>
            </div>
          </article>
        ))}
      </Stagger>

      <div id="quote" className="scroll-mt-20 rounded-xl border border-line bg-surface p-5 sm:p-6">
        <h2>{vi ? 'Soạn yêu cầu báo giá' : 'Draft a quote request'}</h2>
        <p className="mt-2 text-sm text-muted">
          {vi
            ? 'Nội dung chỉ nằm trên trang này. Sao chép bản nháp rồi tự gửi qua kênh liên hệ.'
            : 'Your draft stays on this page. Copy it and send it through your preferred channel.'}
        </p>
        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={compose} onChange={() => setDraft('')}>
          <label className="grid gap-2 sm:col-span-2">
            {vi ? 'Dịch vụ' : 'Service'}
            <select value={kind} onChange={(e) => setKind(e.target.value === 'bot' ? 'bot' : 'web')}>
              {services.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 sm:col-span-2">
            {vi ? 'Bạn cần xây dựng chức năng gì?' : 'What do you need to build?'}
            <textarea required rows={4} value={project} onChange={(e) => setProject(e.target.value)} />
          </label>
          <label className="grid gap-2">
            {vi ? 'Thời gian dự kiến (tùy chọn)' : 'Target date (optional)'}
            <input value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </label>
          <label className="grid gap-2">
            {vi ? 'Thông tin liên hệ (tùy chọn)' : 'Contact details (optional)'}
            <input value={contact} onChange={(e) => setContact(e.target.value)} />
          </label>
          <PressButton
            type="submit"
            disabled={!project.trim()}
            className="primary justify-self-start disabled:opacity-50"
          >
            {vi ? 'Tạo bản nháp' : 'Create draft'}
          </PressButton>
        </form>
        {draft && (
          <div
            className="mt-5 space-y-3 border-t border-line pt-5"
            role="region"
            aria-label={vi ? 'Bản nháp' : 'Draft'}
          >
            <p className="select-all whitespace-pre-wrap rounded-lg bg-canvas p-4">{draft}</p>
            <div className="flex flex-wrap items-center gap-4">
              <CopyButton vi={vi} label={vi ? 'bản nháp' : 'draft'} text={draft} />
              {contactLinks.map(({ name, href }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-text"
                >
                  {vi ? 'Mở' : 'Open'} {name}
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
