import type { ReactNode } from 'react';
import CustomerLayout from './CustomerLayout';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <CustomerLayout variant="none">
      <div className="admin space-y-6">{children}</div>
    </CustomerLayout>
  );
}
