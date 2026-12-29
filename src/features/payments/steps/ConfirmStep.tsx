import { DetailList } from '#/components/DetailList';
import { Button } from '#/components/ui/button';
import { fmtEGP } from './format';

interface ConfirmStepProps {
  amountEGP: number;
  onConfirm: () => void;
  isLoading: boolean;
  error: string | null;
}

export function ConfirmStep({ amountEGP, onConfirm, isLoading, error }: ConfirmStepProps) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-center text-5xl font-bold tracking-[-0.04em] tabular-nums">
        {fmtEGP(amountEGP)}
      </p>

      <DetailList
        rows={[
          { label: 'Fee', value: 'Free' },
          { label: 'Total charged', value: fmtEGP(amountEGP) },
        ]}
      />

      <p className="text-center text-xs text-muted-foreground">
        By confirming, you authorise Topr to charge your card {fmtEGP(amountEGP)} via Stripe. This
        can't be undone.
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
