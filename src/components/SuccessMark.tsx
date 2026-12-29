/** A check that draws itself while a pink ring pulses out. Pass an icon to show that instead. */
export function SuccessMark({ icon }: { icon?: React.ReactNode }) {
  return (
    <span className="relative mb-5 flex size-20 items-center justify-center">
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-success-ring rounded-full bg-brand"
      />
      <span className="relative flex size-20 animate-success-pop items-center justify-center rounded-full bg-primary text-primary-foreground">
        {icon ?? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-9"
          >
            <path
              d="M4 12l5 5L20 6"
              pathLength={1}
              strokeDasharray={1}
              className="animate-success-draw"
            />
          </svg>
        )}
      </span>
    </span>
  );
}
