import clsx from 'clsx';
import { useId } from 'react';
import { directionOf } from '@/app/lib/utils';

const VIEW_W = 100;
const VIEW_H = 40;

function toPath(points: number[]) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const step = points.length > 1 ? VIEW_W / (points.length - 1) : 0;
  return points
    .map((value, i) => {
      const x = i * step;
      // Keep a 2px margin so the stroke isn't clipped at the extremes.
      const y = VIEW_H - 2 - ((value - min) / range) * (VIEW_H - 4);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}

/** Decorative trend line; the numbers it summarises are always shown as text nearby. */
export default function Sparkline({
  points,
  filled = true,
  className,
}: {
  points: number[];
  filled?: boolean;
  className?: string;
}) {
  const gradientId = useId();
  if (points.length < 2) return null;

  const first = points[0] ?? 0;
  const last = points[points.length - 1] ?? 0;
  const direction = directionOf(last - first);
  const line = toPath(points);

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
      className={clsx(
        'overflow-visible',
        direction === 'down' ? 'text-negative' : 'text-positive',
        className,
      )}
    >
      {filled ? (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`${line} L${VIEW_W},${VIEW_H} L0,${VIEW_H} Z`}
            fill={`url(#${gradientId})`}
          />
        </>
      ) : null}
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
