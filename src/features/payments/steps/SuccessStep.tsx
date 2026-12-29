import { Check } from 'lucide-react';
import { Button } from '#/components/ui/button';
import { fmtEGP } from './format';

interface SuccessStepProps {
  amountEGP: number;
  /** False until Stripe has told the API, a few seconds after paying. */
  credited: boolean;
  onClose: () => void;
}

export function SuccessStep({ amountEGP, credited, onClose }: SuccessStepProps) {
  return (
    <div className="flex animate-in flex-col items-center text-center duration-300 fade-in-0 zoom-in-95">
      <span className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-9" strokeWidth={2.5} />
      </span>
      <p className="text-3xl font-bold tracking-tight tabular-nums">{fmtEGP(amountEGP)}</p>
      <p role="status" className="mt-1 text-muted-foreground">
        {credited ? 'Added to your balance' : 'Paid. Adding it to your balance…'}
      </p>
      <Button type="button" size="lg" className="mt-6 w-full" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}
