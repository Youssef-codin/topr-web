import { ArrowLeft, X } from 'lucide-react';
import { Button } from '#/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '#/components/ui/dialog';
import { useSmoothHeight } from '#/hooks/use-smooth-height';
import { cn } from '#/lib/utils';

interface FlowDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  onBack?: () => void;
  step?: number;
  totalSteps?: number;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/** Shell for multi-step money flows: bottom sheet on phones, centred card on desktop. */
export function FlowDialog({
  isOpen,
  onClose,
  title,
  onBack,
  step,
  totalSteps,
  footer,
  children,
}: FlowDialogProps) {
  const smoothHeightRef = useSmoothHeight(title);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        ref={smoothHeightRef}
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-auto bottom-0 flex max-h-[92dvh] max-w-full translate-y-0 flex-col gap-0 overflow-hidden rounded-t-3xl rounded-b-none p-0 sm:top-1/2 sm:bottom-auto sm:max-w-md sm:-translate-y-1/2 sm:rounded-3xl"
      >
        <header className="flex shrink-0 items-center gap-2 px-4 pt-4">
          <div className="flex size-9 items-center justify-center">
            {onBack && (
              <Button type="button" variant="secondary" size="icon-sm" onClick={onBack}>
                <ArrowLeft />
                <span className="sr-only">Back</span>
              </Button>
            )}
          </div>
          <DialogTitle className="flex-1 text-center text-base font-semibold">{title}</DialogTitle>
          <Button type="button" variant="secondary" size="icon-sm" onClick={onClose}>
            <X />
            <span className="sr-only">Close</span>
          </Button>
        </header>

        {step !== undefined && totalSteps !== undefined && (
          <div
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={step}
            className="flex shrink-0 gap-1.5 px-6 pt-4"
          >
            {Array.from({ length: totalSteps }, (_, i) => (
              <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
                <span
                  className={cn(
                    'block h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out',
                    i < step ? 'scale-x-100' : 'scale-x-0'
                  )}
                />
              </span>
            ))}
          </div>
        )}

        <div data-flow-body className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-6 py-5">
          {children}
        </div>

        {footer && <footer className="shrink-0 px-6 pt-1 pb-6">{footer}</footer>}
      </DialogContent>
    </Dialog>
  );
}
