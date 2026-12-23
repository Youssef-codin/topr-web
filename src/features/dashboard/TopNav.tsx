import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeftRight, ChartColumn, House, LogOut } from 'lucide-react';
import { ToprLogo } from '#/components/ToprLogo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu';
import { getInitials } from '#/lib/formatters';
import { cn } from '#/lib/utils';
import { useAuthStore } from '#/store/auth-store';

const NAV_ITEMS = [
  { label: 'Home', to: '/dashboard', icon: House },
  { label: 'Payments', to: '/payments', icon: ArrowLeftRight },
] as const;

function NavItems({ mobile }: { mobile?: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const itemClass = cn(
    'flex items-center rounded-full font-medium transition-colors',
    mobile ? 'flex-1 flex-col gap-0.5 py-1.5 text-[11px]' : 'gap-2 px-4 py-2 text-sm'
  );

  return (
    <>
      {NAV_ITEMS.map(({ label, to, icon: Icon }) => {
        const active = pathname.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={cn(
              itemClass,
              active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className={mobile ? 'size-5' : 'size-4'} />
            {label}
          </Link>
        );
      })}
      <span
        aria-disabled="true"
        title="Analytics is coming soon"
        className={cn(itemClass, 'cursor-default text-muted-foreground/50')}
      >
        <ChartColumn className={mobile ? 'size-5' : 'size-4'} />
        {mobile ? 'Soon' : 'Analytics (soon)'}
      </span>
    </>
  );
}

function UserMenu() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  function handleLogout() {
    logout();
    queryClient.clear();
    navigate({ to: '/login' });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="User menu"
          className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground outline-none transition-opacity hover:opacity-85 focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          {getInitials(user?.full_name)}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60 rounded-2xl p-2">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-semibold">{user?.full_name}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer rounded-xl px-3 py-2">
          <LogOut className="mr-2 size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TopNav() {
  return (
    <>
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link to="/" aria-label="Topr home" className="flex items-center gap-2">
            <ToprLogo />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            <NavItems />
          </nav>
          <UserMenu />
        </div>
      </header>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-background px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <NavItems mobile />
      </nav>
    </>
  );
}
