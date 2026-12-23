import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/scheduled')({
  component: Scheduled,
});

function Scheduled() {
  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Scheduled transfers</h1>
      <p className="text-muted-foreground">
        To create a scheduled transfer, go to Transfers and set a future date.
      </p>
    </div>
  );
}
