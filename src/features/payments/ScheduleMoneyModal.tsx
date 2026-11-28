import { useState, useMemo } from 'react';
import { useForm } from '@tanstack/react-form';
import { Clock } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { DetailList } from '#/components/DetailList';
import { FlowDialog } from '#/components/FlowDialog';
import { Button } from '#/components/ui/button';
import { Input } from '#/components/ui/input';
import { useSendMoney, useTransfers } from '#/hooks/use-transfers';
import { walletApi } from '#/api/client';
import { useOnlineStatus } from '#/hooks/use-online-status';
import { queryKeys } from '#/lib/query-keys';
import { getRecentRecipients } from '#/lib/recent-recipients';
import type { UserSearchResult } from '#/types';
import {
  RecipientStep,
  AmountStep,
  RecipientChip,
  CATS,
  fmtAmount,
} from '#/features/dashboard/send-money-shared';

function buildTimeOptions(): { label: string; value: string }[] {
  const opts: { label: string; value: string }[] = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 30]) {
      const period = h < 12 ? 'AM' : 'PM';
      const displayH = h % 12 === 0 ? 12 : h % 12;
      const displayM = m === 0 ? '00' : '30';
      opts.push({
        label: `${String(displayH).padStart(2, '0')}:${displayM} ${period}`,
        value: `${String(h).padStart(2, '0')}:${displayM}`,
      });
    }
  }
  return opts;
}

const TIME_OPTIONS = buildTimeOptions();

function ScheduleStep({
  recipient,
  dateField,
  timeField,
  animClass,
}: {
  recipient: UserSearchResult;
  dateField: { value: string; onChange: (v: string) => void };
  timeField: { value: string; onChange: (v: string) => void };
  animClass: string;
}) {
  return (
    <div className={`flex flex-col gap-5 ${animClass}`}>
      <RecipientChip recipient={recipient} />
      <label className="flex flex-col gap-2 text-sm font-medium">
        Date
        <Input
          type="date"
          value={dateField.value}
          onChange={(e) => dateField.onChange(e.target.value)}
          min={new Date().toLocaleDateString('en-CA')}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Time
        <select
          value={timeField.value}
          onChange={(e) => timeField.onChange(e.target.value)}
          className="h-12 w-full cursor-pointer rounded-xl bg-secondary px-4 text-base font-normal outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          {TIME_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function ScheduleConfirmStep({
  recipient,
  amount,
  category,
  date,
  time,
  animClass,
}: {
  recipient: UserSearchResult;
  amount: string;
  category: string;
  date: string;
  time: string;
  animClass: string;
}) {
  const numericAmount = parseFloat(amount) || 0;
  const catLabel = CATS.find((c) => c.id === category)?.label;

  const firstSend =
    date && time
      ? new Intl.DateTimeFormat('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        }).format(new Date(`${date}T${time}:00`))
      : 'Not set';

  return (
    <div className={animClass}>
      <p className="text-center text-sm text-muted-foreground">You are scheduling</p>
      <p className="mt-1 mb-6 text-center text-5xl font-bold tracking-[-0.04em] tabular-nums">
        EGP {fmtAmount(numericAmount)}
      </p>
      <DetailList
        rows={[
          { label: 'To', value: recipient.full_name },
          ...(catLabel ? [{ label: 'Category', value: catLabel }] : []),
          { label: 'Sends on', value: firstSend },
          { label: 'Fee', value: 'Free' },
        ]}
      />
      <p className="mt-3 text-center text-xs text-muted-foreground">
        You can cancel from Payments, under Scheduled, any time before it's processed.
      </p>
    </div>
  );
}

export interface ScheduleMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  balanceInPiastres: number;
}

export function ScheduleMoneyModal({
  isOpen,
  onClose,
  balanceInPiastres,
}: ScheduleMoneyModalProps) {
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [animKey, setAnimKey] = useState(0);
  const [recipient, setRecipient] = useState<UserSearchResult | null>(null);
  const [scheduled, setScheduled] = useState(false);

  const sendMoney = useSendMoney();
  const isOnline = useOnlineStatus();
  const queryClient = useQueryClient();
  const { data: transfers = [] } = useTransfers();

  const recentRecipients = useMemo(() => getRecentRecipients(transfers), [transfers]);

  const defaultTime = TIME_OPTIONS.find((o) => o.value === '09:00')?.value ?? TIME_OPTIONS[0].value;

  const form = useForm({
    defaultValues: {
      to_wallet_id: '',
      amount: '',
      category: '',
      date: '',
      time: defaultTime,
    },
    onSubmit: async ({ value }) => {
      const piastres = Math.round((parseFloat(value.amount) || 0) * 100);
      const scheduledAt = new Date(`${value.date}T${value.time}:00`).toISOString();
      await sendMoney.mutateAsync({
        to_wallet_id: value.to_wallet_id,
        amount_in_piastres: piastres,
        scheduled_at: scheduledAt,
        note: value.category || undefined,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.scheduled.list() });
      setScheduled(true);
    },
  });

  const reset = () => {
    setStep(1);
    setDir('fwd');
    setAnimKey(0);
    setRecipient(null);
    setScheduled(false);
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

  const handleSelectRecipient = async (r: UserSearchResult) => {
    setRecipient(r);
    const walletId = r.wallet_id ?? (await walletApi.getWalletByUserId(r.id)).id;
    form.setFieldValue('to_wallet_id', walletId);
    setRecipient({ ...r, wallet_id: walletId });
  };

  const handleClearRecipient = () => {
    setRecipient(null);
    form.setFieldValue('to_wallet_id', '');
    goTo(1);
  };

  const handleClearStep1 = () => {
    setRecipient(null);
    form.setFieldValue('to_wallet_id', '');
  };

  const balanceEGP = balanceInPiastres / 100;
  const animClass =
    dir === 'fwd'
      ? 'animate-in fade-in-0 slide-in-from-right-8 duration-300'
      : 'animate-in fade-in-0 slide-in-from-left-8 duration-300';

  const TITLES = ['Schedule a transfer', 'Amount', 'When', 'Confirm'];

  const footer = scheduled ? (
    <Button type="button" size="lg" className="w-full" onClick={handleClose}>
      Done
    </Button>
  ) : (
    <>
      {sendMoney.isError && (
        <p role="alert" className="mb-3 text-center text-sm text-destructive">
          We couldn't schedule that transfer. Please try again.
        </p>
      )}
      <form.Subscribe
        selector={(s) => ({
          amount: s.values.amount,
          date: s.values.date,
          isSubmitting: s.isSubmitting,
        })}
      >
        {({ amount, date, isSubmitting }) => {
          if (step === 4) {
            return (
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={isSubmitting || sendMoney.isPending || !isOnline}
                onClick={() => form.handleSubmit()}
              >
                {isSubmitting || sendMoney.isPending ? 'Scheduling…' : 'Schedule transfer'}
              </Button>
            );
          }

          const value = parseFloat(amount) || 0;
          const canContinue = [!!recipient, value >= 10 && value <= balanceEGP, !!date][step - 1];

          return (
            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={!canContinue}
              onClick={() => goTo(step + 1)}
            >
              {step === 3 ? 'Review' : 'Continue'}
            </Button>
          );
        }}
      </form.Subscribe>
    </>
  );

  return (
    <FlowDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={scheduled ? 'Scheduled' : TITLES[step - 1]}
      onBack={!scheduled && step > 1 ? () => goTo(step - 1) : undefined}
      step={scheduled ? undefined : step}
      totalSteps={4}
      footer={footer}
    >
      {scheduled ? (
        <div className="flex animate-in flex-col items-center py-6 text-center duration-300 fade-in-0 zoom-in-95">
          <span className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Clock className="size-9" />
          </span>
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            EGP {fmtAmount(parseFloat(form.state.values.amount) || 0)}
          </p>
          <p className="mt-1 text-muted-foreground">Scheduled to {recipient?.full_name}</p>
          <p className="mt-4 text-sm text-muted-foreground">
            You'll find it in Payments, under Scheduled.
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
              <form.Field name="date">
                {(dateF) => (
                  <form.Field name="time">
                    {(timeF) => (
                      <ScheduleStep
                        recipient={recipient}
                        dateField={{ value: dateF.state.value, onChange: dateF.handleChange }}
                        timeField={{ value: timeF.state.value, onChange: timeF.handleChange }}
                        animClass={animClass}
                      />
                    )}
                  </form.Field>
                )}
              </form.Field>
            )}
            {step === 4 && recipient && (
              <form.Subscribe
                selector={(s) => ({
                  amount: s.values.amount,
                  category: s.values.category,
                  date: s.values.date,
                  time: s.values.time,
                })}
              >
                {({ amount, category, date, time }) => (
                  <ScheduleConfirmStep
                    recipient={recipient}
                    amount={amount}
                    category={category}
                    date={date}
                    time={time}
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
