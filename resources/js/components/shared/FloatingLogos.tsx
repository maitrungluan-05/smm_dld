import { siFacebook, siTiktok, siInstagram, siYoutube, siTelegram, siZalo } from 'simple-icons';

export const platforms = [siFacebook, siTiktok, siInstagram, siYoutube, siTelegram, siZalo];

export function FloatingLogos({ count = 6 }: { count?: number }) {
  const icons = platforms.slice(0, Math.min(platforms.length, Math.max(0, Math.floor(count))));
  return (
    <>
      {icons.map((logo, i) => (
        <svg
          aria-hidden
          key={logo.slug}
          viewBox="0 0 24 24"
          fill="currentColor"
          className="stage-mark"
          style={{
            [i % 2 ? 'right' : 'left']: 'var(--logo-edge)',
            top: ((Math.floor(i / 2) + (i % 2 ? .62 : .38)) / Math.ceil((icons.length - i % 2) / 2)) * 100 + '%',
            animationDelay: -i * 1.8 + 's',
          }}
        >
          <path d={logo.path} />
        </svg>
      ))}
    </>
  );
}
