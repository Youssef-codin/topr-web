import { ArrowLeft, X } from 'lucide-react';
import { Button } from '#/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '#/components/ui/dialog';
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
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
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
              <span
                key={i}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-300',
                  i < step ? 'bg-primary' : 'bg-secondary'
                )}
              />
            ))}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && <footer className="shrink-0 px-6 pt-1 pb-6">{footer}</footer>}
      </DialogContent>
    </Dialog>
  );
}
