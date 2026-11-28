import { NoticeScreen } from '#/components/NoticeScreen';
import { Button } from '#/components/ui/button';
import { useOnlineStatus } from '#/hooks/use-online-status';

export function OfflineBanner() {
  const { isOnline, isRetrying, retry } = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed inset-0 z-[100] animate-in overflow-y-auto bg-background duration-200 fade-in">
      <NoticeScreen
        eyebrow="Connection"
        title="You're offline"
        description="Check your connection and try again."
      >
        <Button type="button" size="lg" onClick={retry} disabled={isRetrying}>
          {isRetrying ? 'Retrying…' : 'Try again'}
        </Button>
      </NoticeScreen>
    </div>
  );
}
