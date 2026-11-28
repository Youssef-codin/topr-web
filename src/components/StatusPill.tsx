import { cn } from '#/lib/utils';

const TONES = {
  positive: 'bg-[#e3f4ec] text-[#0f6b48]',
  warning: 'bg-[#fdf3dc] text-[#855800]',
  negative: 'bg-[#fdeaea] text-[#a8241f]',
  info: 'bg-primary text-primary-foreground',
  neutral: 'bg-secondary text-muted-foreground',
} as const;

export function StatusPill({
  tone = 'neutral',
  children,
}: {
  tone?: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize',
        TONES[tone]
      )}
    >
      {children}
    </span>
  );
}
