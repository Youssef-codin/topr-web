import { NoticeScreen } from '#/components/NoticeScreen';
import { Button } from '#/components/ui/button';

interface ErrorFallbackProps {
  error: Error;
  resetError?: () => void;
}

export function ErrorFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <NoticeScreen
      eyebrow="Error"
      title="Something went wrong"
      description={error.message || 'Please try again.'}
    >
      {resetError && (
        <Button type="button" size="lg" onClick={resetError}>
          Try again
        </Button>
      )}
    </NoticeScreen>
  );
}
