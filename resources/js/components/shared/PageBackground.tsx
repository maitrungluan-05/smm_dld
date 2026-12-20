import { useEffect, useId, useRef } from 'react';
import { FloatingLogos } from './FloatingLogos';

type BackgroundProps = {
  variant: 'hero' | 'app' | 'none';
  gridStrength?: 'faint' | 'normal' | 'strong';
  logos?: number;
  running?: boolean;
};

export function PageBackground({
  variant,
  gridStrength = variant === 'hero' ? 'normal' : 'faint',
  logos = variant === 'hero' ? 6 : 4,
  running = true,
}: BackgroundProps) {
  const id = useId().replace(/:/g, '') + '-dots';
  const layer = useRef<HTMLDivElement>(null);
  const animated = variant === 'hero' || logos > 0;

  useEffect(() => {
    const node = layer.current;
    if (!node || !animated || !running) return;
    let visible = false;
    const update = () => {
      node.dataset.running = String(visible && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      node.dataset.running = 'false';
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [variant, animated, running]);

  if (variant === 'none') return null;
  return (
    <div ref={layer} aria-hidden className={'page-pattern ' + variant + '-pattern'}
      data-strength={gridStrength} data-running="false">
      <svg className="stage-dots" width="100%" height="100%">
        <defs>
          <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={'url(#' + id + ')'} />
      </svg>
      {logos > 0 && <FloatingLogos count={logos} />}
    </div>
  );
}
