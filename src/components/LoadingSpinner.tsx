export function LoadingSpinner() {
  return (
    <div role="status" className="flex min-h-[200px] items-center justify-center">
      <span className="size-9 animate-spin rounded-full border-3 border-secondary border-t-brand" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
