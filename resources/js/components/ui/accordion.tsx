import * as Primitive from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export const Accordion = Primitive.Root;
export function AccordionItem({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
    const reduced = useReducedMotion();
    return (
        <Primitive.Item value={title} className="border-b border-line">
            <Primitive.Header>
                <Primitive.Trigger className="flex w-full items-center justify-between gap-5 py-5 text-left font-medium [&[data-state=open]>svg]:rotate-45">
                    {title}
                    <Plus aria-hidden className="shrink-0 transition-transform" size={20} />
                </Primitive.Trigger>
            </Primitive.Header>
            {open === undefined || reduced ? (
                <Primitive.Content className="pb-6 leading-7 text-muted">{children}</Primitive.Content>
            ) : (
                <AnimatePresence initial={false}>
                    {open && (
                        <Primitive.Content forceMount asChild>
                            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }} className="overflow-hidden">
                                <div className="pb-6 leading-7 text-muted">{children}</div>
                            </motion.div>
                        </Primitive.Content>
                    )}
                </AnimatePresence>
            )}
        </Primitive.Item>
    );
}

export function AccordionList({ items }: { items: string[][] }) {
    const [active, setActive] = useState('');
    return (
        <Accordion type="single" collapsible value={active} onValueChange={setActive}
            className="rounded-xl border border-line bg-surface px-5 [&>div:last-child]:border-b-0">
            {items.map(([title, body]) => (
                <AccordionItem key={title} title={title} open={active === title}>{body}</AccordionItem>
            ))}
        </Accordion>
    );
}
