import { CircleAlert, Lock } from 'lucide-react';
import { DetailList } from '#/components/DetailList';
import { Reveal } from '#/components/Reveal';
import { Button } from '#/components/ui/button';
import { fmtEGP, fmtNumber } from './format';

interface ConfirmStepProps {
  amountEGP: number;
  onConfirm: () => void;
  onChangeCard: () => void;
  isLoading: boolean;
  error: string | null;
}

export function ConfirmStep({
  amountEGP,
  onConfirm,
  onChangeCard,
  isLoading,
  error,
}: ConfirmStepProps) {
  const idleLabel = error ? 'Try again' : 'Confirm and pay';

  return (
    <div className="flex flex-col gap-5">
      <div className="py-3 text-center">
        <p className="text-sm text-muted-foreground">You're adding</p>
        <p className="mt-1 flex items-baseline justify-center gap-2 font-bold tabular-nums">
          <span className="text-xl">EGP</span>
          <span className="text-5xl tracking-[-0.04em]">{fmtNumber(amountEGP)}</span>
        </p>
      </div>

      <DetailList
        rows={[
          { label: 'Fee', value: 'Free' },
          {
            label: 'Total charged',
            value: <span className="text-base font-semibold">{fmtEGP(amountEGP)}</span>,
          },
        ]}
      />

      <div>
        <Reveal>
          {error && (
            <div className="pb-5">
              <div role="alert" className="flex gap-3 rounded-2xl bg-destructive/8 p-4 text-sm">
                <CircleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                />
                <div>
                  <p className="font-medium text-destructive">Payment didn't go through</p>
                  <p className="mt-0.5 text-pretty text-muted-foreground">{error}</p>
                  <button
                    type="button"
                    onClick={onChangeCard}
                    disabled={isLoading}
                    className="mt-2 font-medium underline underline-offset-4 disabled:opacity-40"
                  >
                    Change card details
                  </button>
                </div>
              </div>
            </div>
          )}
        </Reveal>
        <div className="flex flex-col gap-3">
          <Button type="button" size="lg" onClick={onConfirm} disabled={isLoading}>
            {!isLoading && <Lock />}
            {isLoading ? 'Processing…' : idleLabel}
          </Button>
          <p className="px-4 text-center text-xs text-balance text-muted-foreground">
            By confirming, you authorise Topr to charge your card {fmtEGP(amountEGP)} via Stripe.
            This can't be undone.
          </p>
        </div>
      </div>
    </div>
  );
}
