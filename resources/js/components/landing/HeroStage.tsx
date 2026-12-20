import { StageCard } from '@/components/shared/StageCard';
import { PageBackground } from '@/components/shared/PageBackground';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { Braces, Check, ClipboardList, Link2, Pause, Play, QrCode, ShoppingBag } from 'lucide-react';

type SceneProps = { vi: boolean; time: number };
const duration = 5600;
const number = new Intl.NumberFormat('vi-VN');
const fraction = (t: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (t - start) / (end - start)));

function Order({ vi, time }: SceneProps) {
  const target = 'https://facebook.com/dld.demo';
  const qty = Math.round(1000 * fraction(time, 1500, 3300));
  const tick = fraction(time, 3950, 4350);
  const press = Math.sin(Math.PI * fraction(time, 3520, 3840));
  return (
    <div className="grid gap-4">
      <div>
        <div className="mb-2 text-muted">{vi ? 'Liên kết Facebook' : 'Facebook link'}</div>
        <div className="flex h-11 items-center gap-2 rounded-lg border border-line bg-canvas px-3">
          <Link2 size={16} className="shrink-0 text-accent-text" />
          <span className="truncate">
            {target.slice(0, Math.floor(target.length * fraction(time, 200, 1700)))}
          </span>
          {time < 1750 && <span className="h-4 w-px bg-accent" />}
        </div>
      </div>
      <div className="flex justify-between gap-2 py-1">
        <div>
          <p className="text-muted">{vi ? 'Số lượng' : 'Quantity'}</p>
          <strong className="text-2xl tracking-tight">{number.format(qty)}</strong>
        </div>
        <div className="text-right">
          <p className="text-muted">{vi ? 'Tổng tiền' : 'Total'}</p>
          <strong className="text-2xl tracking-tight text-accent-text">{number.format(qty * 12)}đ</strong>
        </div>
      </div>
      <div
        className="flex h-12 items-center justify-center gap-2 rounded-lg bg-accent text-base font-semibold text-on-accent"
        style={{ transform: 'scale(' + (1 - press * 0.035) + ')' }}
      >
        {tick > 0 && (
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              d="M4 12l5 5L20 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - tick}
            />
          </svg>
        )}
        {vi ? 'Đặt đơn' : 'Place order'}
      </div>
    </div>
  );
}

// Drive the counter from the same clock as the strokes so hover pauses both.
function SceneCountUp({ time, from, to }: { time: number; from: number; to: number }) {
  const progress = fraction(time, 3150, 4500);
  const amount = from + Math.round((to - from) * (1 - (1 - progress) ** 3));
  return <>{number.format(amount)}đ</>;
}

// Decorative paths only. No payment payload or bank details.
const qrPaths = [
  'M2 8V2H8V8Z', 'M16 8V2H22V8Z', 'M2 16H8V22H2Z',
  'M4 5H6', 'M18 5H20', 'M4 19H6',
  'M11 1V6H13V3', 'M10 8H14', 'M1 11H6V13H3',
  'M8 10V12H11V15H13V11H16V13H19V10H22',
  'M11 22V18H14V20H17V22H21V19', 'M16 15V17H19V15H22V17',
];

function Deposit({ vi, time }: SceneProps) {
  const received = fraction(time, 2800, 3050);
  return (
    <div className="flex items-center justify-between gap-3">
      <svg
        viewBox="-4 -4 32 32"
        className="w-[43%] max-w-44 rounded-xl bg-canvas p-1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      >
        <path
          d="M4 -3H-3V4 M20 -3H27V4 M27 20V27H20 M4 27H-3V20"
          className="text-accent-text"
          strokeWidth=".65"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - fraction(time, 100, 500)}
        />
        {qrPaths.map((d, i) => (
          <path
            key={i}
            d={d}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - fraction(time, 400 + i * 175, 800 + i * 175)}
          />
        ))}
      </svg>
      <div className="flex-1 text-center">
        <div className="text-muted">{vi ? 'Số dư ví' : 'Wallet balance'}</div>
        <div className="my-2 text-xl font-semibold tracking-tight sm:text-3xl">
          <SceneCountUp time={time} from={50000} to={150000} />
        </div>
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-accent-soft p-2 font-medium text-accent-text"
          style={{ opacity: received, transform: `translateY(${(1 - received) * 6}px)` }}
        >
          <Check size={16} />
          {vi ? 'Đã nhận tiền' : 'Payment received'}
        </div>
      </div>
    </div>
  );
}

function Manual({ vi, time }: SceneProps) {
  const steps = vi
    ? ['Tiếp nhận yêu cầu', 'Kiểm tra thông tin', 'Xử lý yêu cầu', 'Hoàn tất']
    : ['Request received', 'Details checked', 'In progress', 'Completed'];
  return (
    <ol className="mx-auto max-w-sm">
      {steps.map((step, i) => {
        const start = 300 + i * 1200;
        const on = fraction(time, start, start + 250);
        return (
          <li key={step} className="relative flex h-14 items-center gap-4">
            {i < steps.length - 1 && (
              <svg className="absolute left-[15px] top-1/2 h-full w-0.5" viewBox="0 0 2 56">
                <path d="M1 0V56" className="text-line" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M1 0V56"
                  className="text-accent"
                  stroke="currentColor"
                  strokeWidth="2"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={1 - fraction(time, start + 250, start + 1200)}
                />
              </svg>
            )}
            <span className="relative grid h-8 w-8 place-items-center rounded-lg border border-line bg-canvas text-muted">
              {i + 1}
              <span
                className="absolute inset-0 grid place-items-center rounded-lg bg-accent text-on-accent"
                style={{ opacity: on }}
              >
                <Check size={18} />
              </span>
            </span>
            <span className="text-[15px] font-medium" style={{ opacity: 0.58 + 0.42 * on }}>
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const command = 'curl https://example.com/demo';
const response = ['{', '  "service": "social-demo",', '  "min": 100,', '  "max": 10000', '}'];

function Api({ time }: SceneProps) {
  const typed = Math.floor(command.length * fraction(time, 200, 2200));
  return (
    <div className="rounded-xl border border-line bg-canvas p-4 font-mono text-[13px] leading-6">
      <div className="min-h-12 break-all font-semibold text-accent-text">
        $ {command.slice(0, typed)}
        {typed < command.length && <span className="inline-block h-4 w-px bg-accent align-middle" />}
      </div>
      <pre className="border-t border-line pt-2">
        {response.map((line, i) => {
          const start = 2350 + i * 420;
          const reveal = fraction(time, start, start + 250);
          return (
            <span
              key={line}
              className="block whitespace-pre-wrap"
              style={{ opacity: reveal, transform: `translateY(${(1 - reveal) * 6}px)` }}
            >
              {line}
            </span>
          );
        })}
      </pre>
    </div>
  );
}

const scenes = [
  { vi: 'Đặt đơn', en: 'Place order', icon: ShoppingBag, render: Order },
  { vi: 'Nạp tiền VietQR', en: 'VietQR deposit', icon: QrCode, render: Deposit },
  { vi: 'Dịch vụ thủ công', en: 'Manual service', icon: ClipboardList, render: Manual },
  { vi: 'API đại lý', en: 'Reseller API', icon: Braces, render: Api },
];

function useMedia(query: string) {
  const [matches, set] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => set(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

type Props = { vi: boolean; background?: boolean };

export default function HeroStage({ vi, background = true }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(stage);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const mobile = useMedia('(max-width: 767px)');
  const pointer = useMedia('(hover: hover) and (pointer: fine)');
  const [hidden, setHidden] = useState(document.hidden);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [clock, setClock] = useState(0);
  const running = visible && !hidden && !paused && !(hover && pointer) && !reduced;
  const tilt = pointer && !mobile && !reduced && visible && !hidden;
  const index = Math.floor(clock / duration);
  const time = clock % duration;
  const { icon: Icon, render: Scene } = scenes[index];
  const lang = vi ? 'vi' : 'en';

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => {
    if (reduced) setClock(0);
  }, [reduced]);

  // One elapsed-time clock for progress, drawing, typing and counters. Resume without skipping.
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame: number;
    function advance(now: number) {
      const elapsed = now - last;
      if (elapsed >= 30) {
        last = now;
        setClock((t) => (t + elapsed) % (scenes.length * duration));
      }
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  function resetTilt() {
    stage.current?.style.removeProperty('--rx');
    stage.current?.style.removeProperty('--ry');
  }
  useEffect(() => {
    if (!tilt) resetTilt();
  }, [tilt]);
  function rotate(e: PointerEvent<HTMLDivElement>) {
    if (!tilt || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    const angle = (position: number) => Math.max(-4, Math.min(4, position * 8 - 4)) + 'deg';
    e.currentTarget.style.setProperty('--ry', angle((e.clientX - box.left) / box.width));
    e.currentTarget.style.setProperty('--rx', angle(1 - (e.clientY - box.top) / box.height));
  }

  return (
    <>
      {background && <PageBackground variant="hero" running={!!running} />}
      <div
        ref={stage}
        data-running={!!running}
        className="stage-shell"
        role="region"
        aria-label={vi ? 'Minh họa tính năng' : 'Feature demo'}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHover(true);
        }}
        onPointerMove={rotate}
        onPointerLeave={() => {
          setHover(false);
          resetTilt();
        }}
      >
        <StageCard className="text-[13px] tabular-nums">
          <div className="flex items-center justify-between gap-2 border-b border-line bg-canvas px-4 py-3">
            <b className="tracking-tight">DLD SMM Studio</b>
            <span className="rounded-md bg-accent-soft px-2 py-1 font-medium text-accent-text">
              {vi ? 'Minh họa' : 'Demo'}
            </span>
          </div>
          <div className="relative h-[306px]" aria-live="off">
            <AnimatePresence initial={false}>
              <motion.div
                key={index}
                className="absolute inset-0 flex flex-col px-4 py-4 sm:px-7"
                initial={reduced ? false : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: reduced ? 0 : 0.4, ease: 'easeOut' }}
              >
                <div className="flex items-center gap-3 text-lg font-semibold tracking-tight">
                  <span className="rounded-lg bg-accent-soft p-2 text-accent-text">
                    <Icon size={20} />
                  </span>
                  {scenes[index][lang]}
                </div>
                <div className="grid flex-1 content-center" aria-hidden>
                  <Scene vi={vi} time={mobile || reduced ? duration : time} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </StageCard>
        <div className="mt-1 flex items-center gap-2">
          {scenes.map((scene, i) => (
            <button
              key={scene.en}
              type="button"
              className="h-11 flex-1"
              aria-label={scene[lang]}
              aria-pressed={index === i}
              onClick={() => {
                // Show a meaningful paused preview and resume at that exact frame.
                const preview = (paused || (hover && pointer)) && !reduced ? 3200 : 0;
                setClock(i * duration + preview);
              }}
            >
              <span className="block h-1 overflow-hidden rounded-md bg-line">
                <span
                  className="block h-full origin-left bg-accent"
                  style={{
                    transform:
                      'scaleX(' + (i < index ? 1 : i > index ? 0 : reduced ? 1 : time / duration) + ')',
                  }}
                />
              </span>
            </button>
          ))}
          {!reduced && (
            <button
              type="button"
              className="grid h-11 w-9 place-items-center text-muted"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? (vi ? 'Tiếp tục' : 'Resume') : vi ? 'Tạm dừng' : 'Pause'}
            >
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
