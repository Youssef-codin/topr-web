import { useState, useMemo, useEffect } from 'react';
import { useForm } from '@tanstack/react-form';
import { Check } from 'lucide-react';
import { DetailList } from '#/components/DetailList';
import { FlowDialog } from '#/components/FlowDialog';
import { Button } from '#/components/ui/button';
import { useSendMoney, useTransfers } from '#/hooks/use-transfers';
import { errorMessage } from '#/api/errors';
import { useAccount } from '#/hooks/use-account';
import { useOnlineStatus } from '#/hooks/use-online-status';
import { getRecentRecipients } from '#/lib/recent-recipients';
import type { Person } from '#/types';
import { RecipientStep, AmountStep, CATS, fmtAmount } from './send-money-shared';

function ConfirmStep({
  recipient,
  balanceInPiastres,
  amount,
  category,
  animClass,
}: {
  recipient: Person;
  balanceInPiastres: number;
  amount: string;
  category: string;
  animClass: string;
}) {
  const numericAmount = parseFloat(amount) || 0;
  const catLabel = CATS.find((c) => c.id === category)?.label;

  return (
    <div className={animClass}>
      <p className="text-center text-sm text-muted-foreground">You are sending</p>
      <p className="mt-1 mb-6 text-center text-5xl font-bold tracking-[-0.04em] tabular-nums">
        EGP {fmtAmount(numericAmount)}
      </p>
      <DetailList
        rows={[
          { label: 'To', value: recipient.username },
          ...(catLabel ? [{ label: 'Category', value: catLabel }] : []),
          { label: 'Fee', value: 'Free' },
          { label: 'Arrives', value: 'Instantly' },
          {
            label: 'Balance after',
            value: `EGP ${fmtAmount(balanceInPiastres / 100 - numericAmount)}`,
          },
        ]}
      />
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Transfers are instant and can't be reversed. Check the recipient before you confirm.
      </p>
    </div>
  );
}

export interface SendMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  balanceInPiastres: number;
  /** Skips the search step and starts on the amount for this person. */
  initialRecipient?: Person | null;
}

export function SendMoneyModal({
  isOpen,
  onClose,
  balanceInPiastres,
  initialRecipient,
}: SendMoneyModalProps) {
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [animKey, setAnimKey] = useState(0);
  const [recipient, setRecipient] = useState<Person | null>(null);
  const [txId, setTxId] = useState<string | null>(null);

  const sendMoney = useSendMoney();
  const isOnline = useOnlineStatus();
  const { data: account } = useAccount();
  const { data: transfers = [] } = useTransfers();
  const recentRecipients = useMemo(
    () => getRecentRecipients(transfers, account?.id ?? ''),
    [transfers, account?.id]
  );

  const form = useForm({
    defaultValues: { to: '', amount: '', category: '' },
    onSubmit: ({ value }) => {
      const piastres = Math.round((parseFloat(value.amount) || 0) * 100);
      // `mutate`, not `mutateAsync`: the error is shown from the mutation's state.
      sendMoney.mutate(
        {
          to: value.to,
          amount: piastres,
          note: value.category || undefined,
        },
        { onSuccess: (transfer) => setTxId(transfer.id) }
      );
    },
  });

  useEffect(() => {
    if (!isOpen || !initialRecipient) return;
    setRecipient(initialRecipient);
    form.setFieldValue('to', initialRecipient.id);
    setStep(2);
  }, [isOpen, initialRecipient, form]);

  const reset = () => {
    setStep(1);
    setDir('fwd');
    setAnimKey(0);
    setRecipient(null);
    setTxId(null);
    sendMoney.reset();
    form.reset();
  };

  const handleClose = () => {
    onClose();
    setTimeout(reset, 300);
  };

  const goTo = (next: number) => {
    setDir(next > step ? 'fwd' : 'back');
    setStep(next);
    setAnimKey((k) => k + 1);
  };

  const handleSelectRecipient = (person: Person) => {
    setRecipient(person);
    form.setFieldValue('to', person.id);
  };

  const handleClearRecipient = () => {
    setRecipient(null);
    form.setFieldValue('to', '');
    goTo(1);
  };

  const handleClearStep1 = () => {
    setRecipient(null);
    form.setFieldValue('to', '');
  };

  const balanceEGP = balanceInPiastres / 100;
  const numericAmount = parseFloat(form.state.values.amount) || 0;
  const canNext1 = !!recipient;

  const animClass =
    dir === 'fwd'
      ? 'animate-in fade-in-0 slide-in-from-right-8 duration-300'
      : 'animate-in fade-in-0 slide-in-from-left-8 duration-300';

  const TITLES = ['Send money', 'Amount', 'Confirm'];
  const sent = !!txId;

  const footer = sent ? (
    <Button type="button" size="lg" className="w-full" onClick={handleClose}>
      Done
    </Button>
  ) : (
    <>
      {sendMoney.isError && (
        <p role="alert" className="mb-3 text-center text-sm text-destructive">
          {errorMessage(sendMoney.error, "The transfer didn't go through. Please try again.")}
        </p>
      )}
      {step === 1 && (
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={!canNext1}
          onClick={() => goTo(2)}
        >
          Continue
        </Button>
      )}
      {step === 2 && (
        <form.Subscribe selector={(s) => s.values.amount}>
          {(amountVal) => {
            const value = parseFloat(amountVal) || 0;
            return (
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={value < 10 || value > balanceEGP}
                onClick={() => goTo(3)}
              >
                Review
              </Button>
            );
          }}
        </form.Subscribe>
      )}
      {step === 3 && (
        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(isSubmitting) => (
            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={isSubmitting || sendMoney.isPending || !isOnline}
              onClick={() => form.handleSubmit()}
            >
              {isSubmitting || sendMoney.isPending ? 'Sending…' : 'Send money'}
            </Button>
          )}
        </form.Subscribe>
      )}
    </>
  );

  return (
    <FlowDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={sent ? 'Sent' : TITLES[step - 1]}
      onBack={!sent && step > 1 ? () => goTo(step - 1) : undefined}
      step={sent ? undefined : step}
      totalSteps={3}
      footer={footer}
    >
      {sent ? (
        <div className="flex animate-in flex-col items-center py-6 text-center duration-300 fade-in-0 zoom-in-95">
          <span className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-9" strokeWidth={2.5} />
          </span>
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            EGP {fmtAmount(numericAmount)}
          </p>
          <p className="mt-1 text-muted-foreground">Sent to {recipient?.username}</p>
          <p className="mt-4 max-w-full text-xs break-all text-muted-foreground">
            Transaction {txId}
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <div key={animKey}>
            {step === 1 && (
              <RecipientStep
                selectedRecipient={recipient}
                onSelect={handleSelectRecipient}
                onClear={handleClearStep1}
                animClass={animClass}
                recentRecipients={recentRecipients}
              />
            )}
            {step === 2 && recipient && (
              <form.Field name="amount">
                {(amountF) => (
                  <form.Field name="category">
                    {(categoryF) => (
                      <AmountStep
                        recipient={recipient}
                        onClearRecipient={handleClearRecipient}
                        balanceInPiastres={balanceInPiastres}
                        amountField={{
                          value: amountF.state.value,
                          onChange: amountF.handleChange,
                          onBlur: amountF.handleBlur,
                          name: amountF.name,
                        }}
                        categoryField={{
                          value: categoryF.state.value,
                          onChange: categoryF.handleChange,
                        }}
                        animClass={animClass}
                      />
                    )}
                  </form.Field>
                )}
              </form.Field>
            )}
            {step === 3 && recipient && (
              <form.Subscribe
                selector={(s) => ({ amount: s.values.amount, category: s.values.category })}
              >
                {({ amount, category }) => (
                  <ConfirmStep
                    recipient={recipient}
                    balanceInPiastres={balanceInPiastres}
                    amount={amount}
                    category={category}
                    animClass={animClass}
                  />
                )}
              </form.Subscribe>
            )}
          </div>
        </form>
      )}
    </FlowDialog>
  );
}
