import type { ReactNode } from 'react';

export function SectionHeader({
  children,
  subtitle,
  page = false,
}: {
  children: ReactNode;
  subtitle?: ReactNode;
  page?: boolean;
}) {
  const title = page ? (
    <h1 className="text-3xl font-semibold tracking-tight">{children}</h1>
  ) : (
    <h2>{children}</h2>
  );
  return subtitle ? (
    <div>
      {title}
      <p className="mt-2 text-muted">{subtitle}</p>
    </div>
  ) : (
    title
  );
}
