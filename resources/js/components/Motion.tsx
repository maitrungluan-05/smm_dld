import { useEffect, useRef, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { router } from '@inertiajs/react';
export { Toast as OrderToast } from './shared/Toast';
export { FadeIn, Stagger } from './shared/FadeIn';
import { RequestState } from './shared/RequestState';
import { formatNumber } from '@/utils/format';

export function PressButton({ lift, ...props }: HTMLMotionProps<'button'> & { lift?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      whileHover={lift && !reduced ? { y: -2 } : undefined}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      {...props}
    />
  );
}

export function FilterTab({
  active,
  group,
  slideBackground = false,
  children,
  className = '',
  ...props
}: Omit<HTMLMotionProps<'button'>, 'children'> & { active: boolean; group: string; slideBackground?: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <PressButton
      {...props}
      aria-pressed={active}
      className={
        'filter-tab relative flex min-h-11 shrink-0 snap-start items-center justify-center gap-2 rounded-lg px-3 py-3 text-[13px] font-medium hover:bg-canvas ' +
        className
      }
    >
      {slideBackground ? <span className="relative z-10">{children}</span> : children}
      {active && (
        <motion.span
          aria-hidden
          layoutId={reduced ? undefined : group}
          className={slideBackground ? 'absolute inset-0 rounded-lg bg-accent-soft' : 'absolute inset-x-2 bottom-0 h-[3px] rounded-md bg-accent'}
          transition={{ duration: reduced ? 0 : 0.25, ease: 'easeOut' }}
        />
      )}
    </PressButton>
  );
}

export function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const current = useRef(0);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      current.current = value;
      return;
    }
    if (!visible || current.current === value) return;
    const controls = animate(current.current, value, {
      duration: 0.4,
      ease: 'easeOut',
      onUpdate: (n) => {
        current.current = n;
        if (ref.current) ref.current.textContent = formatNumber(Math.round(n)) + suffix;
      },
    });
    const sync = () => document.hidden ? controls.pause() : controls.play();
    if (document.hidden) controls.pause();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      controls.stop();
    };
  }, [visible, reduced, value, suffix]);
  return (
    <span className="tabular-nums" ref={ref}>
      {formatNumber(value) + suffix}
    </span>
  );
}

export { CountUp as Count };

export function PlatformChip({ icon, selected, onClick }: {
  icon: { slug: string; title: string; hex: string; path: string };
  selected: boolean;
  onClick: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <PressButton
      aria-pressed={selected}
      onClick={onClick}
      whileHover={reduced ? undefined : 'hover'}
      className="relative flex min-h-20 w-full flex-col items-center justify-center gap-2 rounded-xl border border-line bg-surface text-[13px] font-medium hover:border-accent aria-pressed:border-accent"
    >
      {selected && (
        <motion.span aria-hidden layoutId={reduced ? undefined : 'platform-selection'}
          className="absolute inset-0 rounded-xl bg-accent-soft"
          transition={{duration: reduced ? 0 : 0.25, ease: 'easeOut'}}/>
      )}
      <motion.span className="relative" variants={{hover: { y: -2, rotate: 6 }}}
        transition={{duration: 0.15, ease:'easeOut'}}>
        <motion.svg aria-hidden width="26" height="26" viewBox="0 0 24 24"
          fill={icon.slug === 'tiktok' ? 'currentColor' : '#' + icon.hex}
          animate={{scale: selected && !reduced ? [1, 1.15, 1] : 1}}
          transition={{duration: reduced ? 0 : 0.25, ease:'easeOut'}}>
          <path d={icon.path}/>
        </motion.svg>
      </motion.span>
      <span className="relative">{icon.title}</span>
    </PressButton>
  );
}

export function ServiceRow({children}: {children: ReactNode}) {
  const reduced = useReducedMotion();
  return (
    <motion.tr className="rate-row border-t border-line"
      whileHover={reduced ? undefined : {y: -2}}
      transition={{duration: 0.15, ease:'easeOut'}}>
      {children}
    </motion.tr>
  );
}

export function NavigationMotion() {
  const reduced = useReducedMotion();
  useEffect(
    () =>
      router.on('navigate', () => {
        if (!reduced)
          document.querySelector('main')?.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 250 });
      }),
    [reduced],
  );
  return <RequestState />;
}
