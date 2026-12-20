import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PressButton } from '@/components/Motion';

export function CopyButton({ text, label, vi }: { text: string; label: string; vi: boolean }) {
  const [result, setResult] = useState<'ready' | 'copied' | 'failed'>('ready');
  useEffect(() => {
    setResult('ready');
  }, [text]);
  useEffect(() => {
    if (result !== 'copied') return;
    const timer = setTimeout(() => setResult('ready'), 2200);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult('copied');
    } catch {
      setResult('failed');
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <PressButton
        onClick={copy}
        disabled={!text}
        aria-label={(vi ? 'Sao chép ' : 'Copy ') + label}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-[13px] font-semibold text-accent-text hover:border-accent disabled:opacity-50"
      >
        {result === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">
          {result === 'copied' ? (vi ? 'Đã chép' : 'Copied') : vi ? 'Sao chép' : 'Copy'}
        </span>
      </PressButton>
      {result === 'failed' && (
        <span role="alert" className="text-[13px] text-danger">
          {vi
            ? 'Không thể sao chép tự động. Vui lòng chọn và sao chép nội dung.'
            : 'Select and copy the text manually.'}
        </span>
      )}
    </span>
  );
}
