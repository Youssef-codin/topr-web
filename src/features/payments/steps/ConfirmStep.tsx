import { DetailList } from '#/components/DetailList';
import { Button } from '#/components/ui/button';
import { calcFee, fmtEGP } from './fees';

interface ConfirmStepProps {
  amountEGP: number;
  onConfirm: () => void;
  isLoading: boolean;
  error: string | null;
}

export function ConfirmStep({ amountEGP, onConfirm, isLoading, error }: ConfirmStepProps) {
  const fee = calcFee(amountEGP);
  const total = amountEGP + fee;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-center text-5xl font-bold tracking-[-0.04em] tabular-nums">
        {fmtEGP(amountEGP)}
      </p>

      <DetailList
        rows={[
          { label: 'Added to wallet', value: fmtEGP(amountEGP) },
          { label: 'Stripe fee', value: fmtEGP(fee) },
          { label: 'Total charged', value: fmtEGP(total) },
        ]}
      />

      <p className="text-center text-xs text-muted-foreground">
        By confirming, you authorise Topr to charge your card {fmtEGP(total)} via Stripe. This can't
        be undone.
      </p>

      {error && (
        <p role="alert" className="text-center text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="button" size="lg" onClick={onConfirm} disabled={isLoading}>
        {isLoading ? 'Processing…' : 'Confirm and pay'}
      </Button>
    </div>
  );
}
