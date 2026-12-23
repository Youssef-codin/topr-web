import { useId } from 'react';

/**
 * Folds in a sheet of paper behind a panel: flat matte faces, each shaded away
 * from its crease, with a fine grain. Purely decorative.
 */
export function PaperBackdrop() {
  const id = useId();
  const grain = `${id}grain`;
  // Drawn back to front: each sheet overlaps the one before along a curved crease.
  const folds = [
    {
      id: `${id}a`,
      d: 'M0 0H1000V500H0Z',
      from: [0, 0],
      to: [700, 500],
      shades: ['#222225', '#1c1c1f'],
    },
    {
      id: `${id}b`,
      d: 'M130 500C150 300 190 120 300 95C430 75 520 300 690 500Z',
      from: [290, 110],
      to: [450, 420],
      shades: ['#151517', '#1d1d20'],
    },
    {
      id: `${id}c`,
      d: 'M300 95C430 130 540 300 590 500H690C520 300 430 75 300 95Z',
      from: [390, 200],
      to: [600, 380],
      shades: ['#252528', '#1e1e21'],
    },
    {
      id: `${id}d`,
      d: 'M1000 60C830 150 720 320 700 500H1000Z',
      from: [780, 250],
      to: [960, 420],
      shades: ['#242427', '#1b1b1e'],
    },
  ];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 500"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full"
    >
      <defs>
        {folds.map((fold) => (
          <linearGradient
            key={fold.id}
            id={fold.id}
            gradientUnits="userSpaceOnUse"
            x1={fold.from[0]}
            y1={fold.from[1]}
            x2={fold.to[0]}
            y2={fold.to[1]}
          >
            <stop offset="0" stopColor={fold.shades[0]} />
            <stop offset="1" stopColor={fold.shades[1]} />
          </linearGradient>
        ))}
        <filter id={grain} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>

      {folds.map((fold) => (
        <path key={fold.id} d={fold.d} fill={`url(#${fold.id})`} />
      ))}
      <rect
        width="1000"
        height="500"
        filter={`url(#${grain})`}
        opacity="0.16"
        style={{ mixBlendMode: 'soft-light' }}
      />
    </svg>
  );
}
