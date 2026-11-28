import { useState } from 'react';
import { CardNumberElement, CardExpiryElement, CardCvcElement } from '@stripe/react-stripe-js';
import type { StripeCardNumberElementChangeEvent } from '@stripe/stripe-js';
import { Button } from '#/components/ui/button';
import { Input } from '#/components/ui/input';
import { calcFee, fmtEGP } from './fees';

interface CardStepProps {
  amountEGP: number;
  onPay: (cardholderName: string) => void;
}

const fieldClass =
  'w-full rounded-xl border border-transparent bg-secondary px-4 py-3.5 transition-colors focus-within:border-foreground focus-within:bg-background';

const elOptions = {
  style: {
    base: {
      color: '#0c0d0f',
      fontFamily: 'system-ui, sans-serif',
      fontSize: '16px',
      '::placeholder': { color: '#646a73' },
    },
    invalid: { color: '#c7302b' },
  },
};

export function CardStep({ amountEGP, onPay }: CardStepProps) {
  const [name, setName] = useState('');
  const [cardNumComplete, setCardNumComplete] = useState(false);
  const [cardExpiryComplete, setCardExpiryComplete] = useState(false);
  const [cardCvcComplete, setCardCvcComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fee = calcFee(amountEGP);
  const total = amountEGP + fee;

  function handlePay() {
    if (!cardNumComplete || !cardExpiryComplete || !cardCvcComplete || !name.trim()) {
      setError('Please complete all card details.');
      return;
    }
    setError(null);
    onPay(name);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-1.5 text-sm font-medium">Card number</p>
        <div className={fieldClass}>
          <CardNumberElement
            options={elOptions}
            onChange={(e: StripeCardNumberElementChangeEvent) => setCardNumComplete(e.complete)}
          />
        </div>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Name on card
        <Input
          type="text"
          autoComplete="cc-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Youssef Hany"
          className="font-normal"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="mb-1.5 text-sm font-medium">Expiry</p>
          <div className={fieldClass}>
            <CardExpiryElement
              options={elOptions}
              onChange={(e) => setCardExpiryComplete(e.complete)}
            />
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium">CVC</p>
          <div className={fieldClass}>
            <CardCvcElement options={elOptions} onChange={(e) => setCardCvcComplete(e.complete)} />
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="button" size="lg" onClick={handlePay}>
        Pay {fmtEGP(total)}
      </Button>

      <p className="text-center text-xs text-muted-foreground">Card payments secured by Stripe</p>
    </div>
  );
}
