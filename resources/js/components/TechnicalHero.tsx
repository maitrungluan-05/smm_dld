import { landingDescription } from '@/i18n/translations';
import type { Locale } from '@/types/smm';

export default function TechnicalHero({ locale }: { locale: Locale }) {
  return <p className="text-muted">{landingDescription[locale]}</p>;
}
