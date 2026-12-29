import { useId } from 'react';
import { cn } from '#/lib/utils';

const T_PATH = 'M180 0V158q0 32 32 32h18M141 58h100';

function setTilt(el: HTMLElement, x: number, y: number) {
  el.style.setProperty('--rx', `${y}deg`);
  el.style.setProperty('--ry', `${x}deg`);
}

function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  setTilt(event.currentTarget, x * 22, y * -18);
  event.currentTarget.style.setProperty('--glare-x', `${(x + 0.5) * 100}%`);
  event.currentTarget.style.setProperty('--glare-y', `${(y + 0.5) * 100}%`);
}

function handlePointerLeave(event: React.PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty('--rx');
  event.currentTarget.style.removeProperty('--ry');
}

interface ToprCardProps {
  holder?: string;
  className?: string;
  /** No depth, tilt or sheen. */
  flat?: boolean;
}

/** Matte black card with a giant "t." pressed into it. Tilts towards the pointer unless flat. */
export function ToprCard({ holder, className, flat }: ToprCardProps) {
  const id = useId();
  const metal = `${id}metal`;
  const sheen = `${id}sheen`;
  const edge = `${id}edge`;
  const chip = `${id}chip`;
  const brush = `${id}brush`;

  return (
    <div
      aria-hidden="true"
      onPointerMove={flat ? undefined : handlePointerMove}
      onPointerLeave={flat ? undefined : handlePointerLeave}
      className={cn('group/card w-full [perspective:900px]', className)}
    >
      <div
        className={cn(
          'relative rounded-[4.4%/7%]',
          !flat &&
            '[transform:rotateX(var(--rx,7deg))_rotateY(var(--ry,-11deg))] shadow-[1px_1px_0_#2f3034,2px_2px_0_#222327,3px_3px_0_#121315,18px_30px_40px_-14px_rgba(0,0,0,0.55)] transition-transform duration-200 ease-out'
        )}
      >
        <svg viewBox="0 0 320 202" className="block w-full overflow-hidden rounded-[inherit]">
          <defs>
            <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2a2b2f" />
              <stop offset="0.5" stopColor="#1d1e21" />
              <stop offset="1" stopColor="#17181a" />
            </linearGradient>
            <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="0.6">
              <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.46" stopColor="#fff" stopOpacity="0.05" />
              <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={edge} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.06" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id={chip} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f4f5f7" />
              <stop offset="0.45" stopColor="#a9adb5" />
              <stop offset="0.7" stopColor="#e2e4e8" />
              <stop offset="1" stopColor="#8b8f97" />
            </linearGradient>
            {/* Fine horizontal grain, like brushed metal. */}
            <filter id={brush} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 0.9" numOctaves="2" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>

          <rect width="320" height="202" fill={`url(#${metal})`} />
          <rect
            width="320"
            height="202"
            filter={`url(#${brush})`}
            opacity="0.09"
            style={{ mixBlendMode: 'overlay' }}
          />

          {/* Giant "t.", engraved: a light lip under a dark cut. */}
          <g transform="translate(294 178) scale(0.72) translate(-298 -212)">
            <g transform="translate(1.6 1.8)" opacity="0.07">
              <path d={T_PATH} fill="none" stroke="#fff" strokeWidth="44" />
              <circle cx="268" cy="182" r="30" fill="#fff" />
            </g>
            <path d={T_PATH} fill="none" stroke="#111214" strokeWidth="44" />
            <circle cx="268" cy="182" r="30" fill="#111214" />
          </g>

          {!flat && <rect width="320" height="202" fill={`url(#${sheen})`} />}

          {/* Logo */}
          <text x="26" y="52" fill="#f4f5f7" fontSize="32" fontWeight="800" letterSpacing="-1.76">
            topr
          </text>
          <circle cx="90.5" cy="48.5" r="3.7" className="fill-brand" />

          {/* Chip */}
          <rect x="26" y="80" width="46" height="35" rx="7" fill={`url(#${chip})`} />
          <path
            d="M26 91.5h15v12H26M72 91.5H57v12h15M41 80v35M57 80v35"
            fill="none"
            stroke="#6d7179"
            strokeWidth="1.1"
          />

          <text x="26" y="178" fill="#e4e6ea" fontSize="14" fontWeight="600" letterSpacing="0.4">
            {holder?.slice(0, 24)}
          </text>

          <rect
            x="0.75"
            y="0.75"
            width="318.5"
            height="200.5"
            rx="13.5"
            fill="none"
            stroke={`url(#${edge})`}
            strokeWidth="1.5"
          />
        </svg>
        {!flat && (
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_var(--glare-x,50%)_var(--glare-y,50%),rgb(255_255_255/0.2),transparent_55%)] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100" />
        )}
      </div>
    </div>
  );
}
