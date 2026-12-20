import { platforms } from './FloatingLogos';

export function CardWatermark({ platform = 'telegram' }: { platform?: string }) {
  const icon = platforms.find(item => item.slug === platform.toLowerCase()) ?? platforms[0];
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="card-watermark" fill="currentColor">
      <path d={icon.path} />
    </svg>
  );
}
