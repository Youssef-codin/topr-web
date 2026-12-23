import { ToprLogo } from './ToprLogo';

interface NoticeScreenProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

/** Full-height message used for errors, 404, offline and service-down states. */
export function NoticeScreen({ eyebrow, title, description, children }: NoticeScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 py-12 text-center">
      <div className="mb-10 flex items-center gap-2">
        <ToprLogo />
      </div>
      <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
      <h1 className="mt-2 max-w-lg text-4xl font-bold tracking-[-0.04em] sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-md text-muted-foreground">{description}</p>
      {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
