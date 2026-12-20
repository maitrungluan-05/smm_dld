import * as Primitive from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

export const Accordion = Primitive.Root;
export function AccordionItem({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Primitive.Item value={title} className="border-b border-line">
            <Primitive.Header>
                <Primitive.Trigger className="flex w-full items-center justify-between gap-5 py-5 text-left font-medium [&[data-state=open]>svg]:rotate-45">
                    {title}
                    <Plus aria-hidden className="shrink-0 transition-transform" size={20} />
                </Primitive.Trigger>
            </Primitive.Header>
            <Primitive.Content className="pb-6 leading-7 text-muted">{children}</Primitive.Content>
        </Primitive.Item>
    );
}
