import { useState } from 'react';
import { DetailList } from '#/components/DetailList';
import { Button } from '#/components/ui/button';
import { cn } from '#/lib/utils';
import { calcFee, fmtEGP } from './fees';

const PRESETS = [100, 500, 1000, 2000, 5000] as const;

interface AmountStepProps {
  amountEGP: number;
  onAmountChange: (egp: number) => void;
  onContinue: () => void;
  isLoading: boolean;
}

export function AmountStep({ amountEGP, onAmountChange, onContinue, isLoading }: AmountStepProps) {
  const [customInput, setCustomInput] = useState('');

  const displayAmount = customInput ? parseFloat(customInput) || 0 : amountEGP;
  const fee = calcFee(displayAmount);
  const total = displayAmount + fee;
  const canContinue = displayAmount >= 10 && !isLoading;

  function handlePreset(preset: number) {
    setCustomInput('');
    onAmountChange(preset);
  }

  function handleCustom(value: string) {
    setCustomInput(value);
    onAmountChange(parseFloat(value) || 0);
  }

  return (
    <div className="flex flex-col gap-5">
      <label className="flex cursor-text items-baseline justify-center gap-2">
        <span className="text-2xl font-bold">EGP</span>
        <input
          type="number"
          min={10}
          aria-label="Amount to add"
          value={customInput}
          onChange={(e) => handleCustom(e.target.value)}
          onBlur={() => {
            if (!customInput) onAmountChange(amountEGP || 500);
          }}
          placeholder={String(amountEGP || 500)}
          className="max-w-52 min-w-[2ch] [field-sizing:content] bg-transparent text-6xl font-bold tracking-[-0.04em] tabular-nums outline-none [appearance:textfield] focus-visible:border-b-2 focus-visible:border-foreground [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </label>

      <div className="flex flex-wrap justify-center gap-2">
        {PRESETS.map((v) => {
          const isActive = v === amountEGP && !customInput;
          return (
            <button
              type="button"
              key={v}
              aria-pressed={isActive}
              onClick={() => handlePreset(v)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                isActive ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-border'
              )}
            >
              {v >= 1000 ? `${v / 1000}K` : v}
            </button>
          );
        })}
      </div>

      <DetailList
        rows={[
          { label: 'Added to wallet', value: fmtEGP(displayAmount) },
          { label: 'Stripe fee (2.9% + EGP 9)', value: fmtEGP(fee) },
          { label: 'Total charged', value: fmtEGP(total) },
        ]}
      />

      <Button type="button" size="lg" onClick={onContinue} disabled={!canContinue}>
        {isLoading ? 'Requesting session…' : 'Continue'}
      </Button>

      <p className="text-center text-xs text-muted-foreground">Card payments secured by Stripe</p>
    </div>
  );
}
