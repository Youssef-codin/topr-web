import { useState } from 'react';
import { useOnlineStatus } from '#/hooks/use-online-status';
import { Elements, useStripe, useElements, CardNumberElement } from '@stripe/react-stripe-js';
import { useQueryClient } from '@tanstack/react-query';
import { FlowDialog } from '#/components/FlowDialog';
import { useTopUp, useWallet } from '#/hooks/use-wallet';
import { queryKeys } from '#/lib/query-keys';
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
  const queryClient = useQueryClient();

  const [step, setStep] = useState<Step>(1);
  const [amountEGP, setAmountEGP] = useState(500);
  const [cardholderName, setCardholderName] = useState('');
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const topUp = useTopUp();
  const isOnline = useOnlineStatus();
  const { data: wallet } = useWallet();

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

  async function handleContinue() {
    try {
      await topUp.mutateAsync(amountEGP * 100);
    } catch {
      // Backend error: advance anyway so user reaches the card UI.
    }
    setStep(2);
  }

  function handlePay(name: string) {
    setCardholderName(name);
    setStep(3);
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
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.all });
      setStep(4);
    } catch {
      setConfirmError('Network error. Please check your connection and try again.');
    } finally {
      setIsConfirming(false);
    }
  }

  const newBalanceEGP = (wallet?.balance ?? 0) / 100 + (step === 4 ? amountEGP : 0);

  return (
    <FlowDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={STEP_TITLES[step - 1]}
      onBack={step === 2 ? () => setStep(1) : step === 3 ? () => setStep(2) : undefined}
      step={step < 4 ? step : undefined}
      totalSteps={3}
    >
      {step === 1 && (
        <AmountStep
          amountEGP={amountEGP}
          onAmountChange={setAmountEGP}
          onContinue={handleContinue}
          isLoading={topUp.isPending || !isOnline}
        />
      )}

      {/* CardStep stays in the DOM from step 2 onward (display:none on step 3)
                so Stripe iframes remain mounted for elements.getElement() in handleConfirm */}
      <div className={step === 2 || step === 3 ? '' : 'hidden'}>
        <div className={step !== 2 ? 'hidden' : ''}>
          <CardStep amountEGP={amountEGP} onPay={handlePay} />
        </div>
        {step === 3 && (
          <ConfirmStep
            amountEGP={amountEGP}
            onConfirm={handleConfirm}
            isLoading={isConfirming || !isOnline}
            error={confirmError}
          />
        )}
      </div>

      {step === 4 && (
        <SuccessStep amountEGP={amountEGP} newBalanceEGP={newBalanceEGP} onClose={handleClose} />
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
