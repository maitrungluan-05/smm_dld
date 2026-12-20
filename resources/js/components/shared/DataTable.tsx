import type { TableHTMLAttributes } from 'react';

export function DataTable({ className = '', children, ...props }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table className={'data-table min-w-full divide-y divide-line text-left ' + className} {...props}>
      {children}
    </table>
  );
}
