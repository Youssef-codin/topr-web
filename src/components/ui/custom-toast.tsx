import {
  CircleCheckIcon,
  ClipboardCheckIcon,
  ClipboardIcon,
  InfoIcon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { cn } from '#/lib/utils.ts';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface CustomToastProps {
  id: string | number;
  type: ToastType;
  message: string;
  description?: string;
  duration?: number;
  copyText?: string;
}

const config: Record<ToastType, { icon: React.ElementType; tone: string }> = {
  success: { icon: CircleCheckIcon, tone: 'text-[#4cd69f]' },
  error: { icon: OctagonXIcon, tone: 'text-[#ff8a84]' },
  warning: { icon: TriangleAlertIcon, tone: 'text-[#ffcc5c]' },
  info: { icon: InfoIcon, tone: 'text-[#8db0ff]' },
};

export function CustomToast({
  id,
  type,
  message,
  description,
  duration = 4000,
  copyText,
}: CustomToastProps) {
  const [copied, setCopied] = useState(false);
  const { icon: Icon, tone } = config[type];

  useEffect(() => {
    const timeout = setTimeout(() => toast.dismiss(id), duration);
    return () => clearTimeout(timeout);
  }, [duration, id]);

  function handleCopy() {
    if (!copyText) return;
    navigator.clipboard.writeText(copyText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex w-full items-start gap-3 rounded-2xl bg-primary p-4 text-primary-foreground shadow-xl">
      <Icon className={cn('mt-0.5 size-5 shrink-0', tone)} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{message}</p>
        {description && <p className="mt-0.5 text-sm text-white/70">{description}</p>}
        {copyText && (
          <button
            type="button"
            onClick={handleCopy}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium hover:bg-white/20"
          >
            {copied ? (
              <ClipboardCheckIcon className="size-3.5" />
            ) : (
              <ClipboardIcon className="size-3.5" />
            )}
            {copied ? 'Copied' : 'Copy stack trace'}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => toast.dismiss(id)}
        className="rounded-full p-1 text-white/60 hover:text-white"
      >
        <XIcon className="size-4" />
        <span className="sr-only">Dismiss</span>
      </button>
    </div>
  );
}
