import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Search, X } from 'lucide-react';
import { UserAvatar } from '#/components/UserAvatar';
import { Button } from '#/components/ui/button';
import { Input } from '#/components/ui/input';
import { useAccountSearch } from '#/hooks/use-account';
import { cn } from '#/lib/utils';
import type { Person } from '#/types';

export const CATS = [
  { id: 'subscription', label: 'Subscription' },
  { id: 'rent', label: 'Rent' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'food', label: 'Food' },
  { id: 'transport', label: 'Transport' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'entertainment', label: 'Entertainment' },
  { id: 'other', label: 'Other' },
];

export const fmtAmount = (n: number) =>
  n.toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const chipClass = (active: boolean) =>
  cn(
    'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
    active ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-border'
  );

export function RecipientChip({ recipient, onClear }: { recipient: Person; onClear?: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
      <UserAvatar name={recipient.username} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{recipient.username}</p>
        <p className="text-sm text-muted-foreground">On Topr</p>
      </div>
      {onClear && (
        <Button type="button" variant="ghost" size="icon-sm" onClick={onClear}>
          <X />
          <span className="sr-only">Change recipient</span>
        </Button>
      )}
    </div>
  );
}

export function RecipientStep({
  selectedRecipient,
  onSelect,
  onClear,
  animClass,
  recentRecipients,
}: {
  selectedRecipient: Person | null;
  onSelect: (r: Person) => void;
  onClear: () => void;
  animClass: string;
  recentRecipients: Person[];
}) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 200);
    return () => clearTimeout(t);
  }, [query]);

  const { data: results = [] } = useAccountSearch(debouncedQuery);

  if (selectedRecipient) {
    return (
      <div className={animClass}>
        <RecipientChip
          recipient={selectedRecipient}
          onClear={() => {
            setQuery('');
            setDebouncedQuery('');
            onClear();
          }}
        />
      </div>
    );
  }

  const searching = debouncedQuery.length >= 2;
  const users = searching ? results : recentRecipients;

  return (
    <div className={animClass}>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by username"
          aria-label="Search recipients"
          className="rounded-full pl-11"
        />
      </div>

      <div className="mt-4 min-h-56">
        {!searching && users.length > 0 && (
          <p className="mb-1 text-sm font-medium text-muted-foreground">Recent</p>
        )}
        {users.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {searching
              ? 'No one found by that username.'
              : 'Type at least two characters to search.'}
          </p>
        ) : (
          <ul>
            {users.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => onSelect(user)}
                  className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-secondary"
                >
                  <UserAvatar name={user.username} />
                  <span className="truncate font-medium">{user.username}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function AmountStep({
  recipient,
  onClearRecipient,
  balanceInPiastres,
  amountField,
  categoryField,
  animClass,
}: {
  recipient: Person;
  onClearRecipient: () => void;
  balanceInPiastres: number;
  amountField: { value: string; onChange: (v: string) => void; onBlur: () => void; name: string };
  categoryField: { value: string; onChange: (v: string) => void };
  animClass: string;
}) {
  const amountBoxRef = useRef<HTMLDivElement>(null);
  const balanceEGP = balanceInPiastres / 100;
  const numericAmount = parseFloat(amountField.value) || 0;
  const isOverBalance = numericAmount > balanceEGP;
  const isBelowMin = numericAmount > 0 && numericAmount < 10;
  const isEmpty = numericAmount === 0;
  const [touched, setTouched] = useState(false);
  const hasError = touched && (isEmpty || isBelowMin || isOverBalance);

  const handleAmountChange = (val: string) => {
    const clean = val.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
    amountField.onChange(clean);
  };

  const handleBlur = () => {
    setTouched(true);
    amountField.onBlur();
    if ((isEmpty || isBelowMin || isOverBalance) && amountBoxRef.current) {
      gsap.to(amountBoxRef.current, {
        keyframes: { x: [0, -8, 8, -4, 4, 0] },
        duration: 0.35,
        ease: 'power2.out',
      });
    }
  };

  const pick = (value: number) => {
    amountField.onChange(String(value));
    setTouched(true);
  };

  return (
    <div className={cn('flex flex-col gap-5', animClass)}>
      <RecipientChip recipient={recipient} onClear={onClearRecipient} />

      <div className="text-center">
        <div ref={amountBoxRef} className="flex items-baseline justify-center gap-2">
          <span className="text-2xl font-bold">EGP</span>
          {/* The hidden copy of the text sets the width, so the input is exactly as wide as its digits. */}
          <div className="inline-grid max-w-[70%] grid-cols-1 overflow-hidden text-6xl font-bold tracking-[-0.04em] tabular-nums">
            <span
              aria-hidden="true"
              className="invisible col-start-1 row-start-1 px-0.5 whitespace-pre"
            >
              {amountField.value || '0'}
            </span>
            <input
              name={amountField.name}
              type="text"
              inputMode="decimal"
              aria-label="Amount in Egyptian pounds"
              aria-invalid={hasError}
              value={amountField.value}
              onChange={(e) => handleAmountChange(e.target.value)}
              onBlur={handleBlur}
              placeholder="0"
              className="col-start-1 row-start-1 w-0 min-w-full bg-transparent px-0.5 tracking-[inherit] outline-none placeholder:text-muted-foreground/40 aria-invalid:text-destructive"
            />
          </div>
        </div>
        <p
          role={hasError ? 'alert' : undefined}
          className={cn('mt-1 text-sm', hasError ? 'text-destructive' : 'text-muted-foreground')}
        >
          {!hasError
            ? `Balance: EGP ${fmtAmount(balanceEGP)}`
            : isEmpty
              ? 'Enter an amount'
              : isBelowMin
                ? 'The minimum is EGP 10.00'
                : `That is EGP ${fmtAmount(numericAmount - balanceEGP)} more than your balance`}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {[50, 100, 250, 500].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => pick(v)}
              className={chipClass(numericAmount === v)}
            >
              {v}
            </button>
          ))}
          <button type="button" onClick={() => pick(balanceEGP)} className={chipClass(false)}>
            Max
          </button>
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-muted-foreground">
          What's it for? (optional)
        </legend>
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => {
            const active = categoryField.value === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => categoryField.onChange(active ? '' : c.id)}
                className={chipClass(active)}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
