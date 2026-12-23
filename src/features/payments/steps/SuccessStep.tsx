import { Check } from 'lucide-react';
import { DetailList } from '#/components/DetailList';
import { Button } from '#/components/ui/button';
import { fmtEGP } from './fees';

interface SuccessStepProps {
  amountEGP: number;
  newBalanceEGP: number;
  onClose: () => void;
}

export function SuccessStep({ amountEGP, newBalanceEGP, onClose }: SuccessStepProps) {
  return (
    <div className="flex animate-in flex-col items-center text-center duration-300 fade-in-0 zoom-in-95">
      <span className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-9" strokeWidth={2.5} />
      </span>
      <p className="text-3xl font-bold tracking-tight tabular-nums">{fmtEGP(amountEGP)}</p>
      <p className="mt-1 text-muted-foreground">Added to your balance</p>
      <div className="my-6 w-full text-left">
        <DetailList rows={[{ label: 'New balance', value: fmtEGP(newBalanceEGP) }]} />
      </div>
      <Button type="button" size="lg" className="w-full" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}
