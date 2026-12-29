import { useState } from 'react';
import { useOnlineStatus } from '#/hooks/use-online-status';
import { Elements, useStripe, useElements, CardNumberElement } from '@stripe/react-stripe-js';
import { FlowDialog } from '#/components/FlowDialog';
import { errorMessage } from '#/api/errors';
import { useCreateTopup, useTopupCredited } from '#/hooks/use-topups';
import { stepAnimation, type StepDirection } from '#/lib/step-animation';
import { getStripePromise } from '#/lib/stripe';
import { AmountStep } from './steps/AmountStep';
import { CardStep } from './steps/CardStep';
import { ConfirmStep } from './steps/ConfirmStep';
import { SuccessStep } from './steps/SuccessStep';

type Step = 1 | 2 | 3 | 4;

const STEP_TITLES = ['Add money', 'Card details', 'Confirm', 'Done'];

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function DepositModalInner({ isOpen, onClose }: DepositModalProps) {
  const stripe = useStripe();
  const elements = useElements();

  const [step, setStep] = useState<Step>(1);
  const [direction, setDirection] = useState<StepDirection>('fwd');
  const [amountEGP, setAmountEGP] = useState(500);
  const [cardholderName, setCardholderName] = useState('');
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const topUp = useCreateTopup();
  const credited = useTopupCredited(step === 4 ? topUp.data?.id : undefined);
  const isOnline = useOnlineStatus();

  function handleClose() {
    onClose();
    setTimeout(() => {
      setStep(1);
      setAmountEGP(500);
      setCardholderName('');
      setConfirmError(null);
      setIsConfirming(false);
      topUp.reset();
    }, 200);
  }

  function goTo(next: Step) {
    setDirection(next > step ? 'fwd' : 'back');
    setStep(next);
  }

  function handleContinue() {
    const piastres = Math.round(amountEGP * 100);
    topUp.mutate(piastres, { onSuccess: () => goTo(2) });
  }

  function handlePay(name: string) {
    setCardholderName(name);
    setConfirmError(null);
    goTo(3);
  }

  async function handleConfirm() {
    if (!stripe || !elements || !topUp.data?.client_secret) {
      setConfirmError('Session expired. Please go back and try again.');
      return;
    }
    const cardElement = elements.getElement(CardNumberElement);
    if (!cardElement) return;

    setIsConfirming(true);
    setConfirmError(null);
    try {
      const { error } = await stripe.confirmCardPayment(topUp.data.client_secret, {
        payment_method: {
          card: cardElement,
          billing_details: { name: cardholderName },
        },
      });
      if (error) {
        setConfirmError(error.message ?? 'Payment failed. Please try again.');
        return;
      }
      goTo(4);
    } catch {
      setConfirmError('Network error. Please check your connection and try again.');
    } finally {
      setIsConfirming(false);
    }
  }

  const topUpError = topUp.error
    ? errorMessage(topUp.error, "We couldn't start the payment. Please try again.")
    : null;

  const animClass = stepAnimation(direction);

  return (
    <FlowDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={STEP_TITLES[step - 1]}
      onBack={step === 2 ? () => goTo(1) : step === 3 ? () => goTo(2) : undefined}
      step={step < 4 ? step : undefined}
      totalSteps={3}
    >
      {step === 1 && (
        <div className={animClass}>
          {' '}
          <AmountStep
            amountEGP={amountEGP}
            onAmountChange={setAmountEGP}
            onContinue={handleContinue}
            isLoading={topUp.isPending || !isOnline}
            error={topUpError}
          />
        </div>
      )}

      {/* CardStep stays in the DOM from step 2 onward (display:none on step 3)
                so Stripe iframes remain mounted for elements.getElement() in handleConfirm */}
      <div className={step === 2 || step === 3 ? '' : 'hidden'}>
        <div className={step === 2 ? animClass : 'hidden'}>
          <CardStep amountEGP={amountEGP} onPay={handlePay} />
        </div>
        {step === 3 && (
          <div className={animClass}>
            {' '}
            <ConfirmStep
              amountEGP={amountEGP}
              onConfirm={handleConfirm}
              onChangeCard={() => goTo(2)}
              isLoading={isConfirming || !isOnline}
              error={confirmError}
            />
          </div>
        )}
      </div>

      {step === 4 && (
        <SuccessStep amountEGP={amountEGP} credited={credited} onClose={handleClose} />
      )}
    </FlowDialog>
  );
}

export function DepositModal({ isOpen, onClose }: DepositModalProps) {
  const [sessionKey, setSessionKey] = useState(0);

  function handleClose() {
    onClose();
    // Remount Elements after close animation so card fields are blank on next open
    setTimeout(() => setSessionKey((k) => k + 1), 300);
  }

  return (
    <>
      {isOpen && (
        <Elements key={sessionKey} stripe={getStripePromise()}>
          <DepositModalInner isOpen={isOpen} onClose={handleClose} />
        </Elements>
      )}
    </>
  );
}
