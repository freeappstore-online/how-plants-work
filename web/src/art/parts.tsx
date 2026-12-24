import type { ReactNode } from 'react';

/** Shared drawings. Colours come from the --art-* tokens, so scenes follow the theme. */

export function Leaf({ x, y, size, angle, className = 'fill-leaf' }: { x: number; y: number; size: number; angle: number; className?: string }) {
  const s = size;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0C${s * 0.2} ${-s * 0.42} ${s * 0.72} ${-s * 0.38} ${s} 0C${s * 0.72} ${s * 0.3} ${s * 0.25} ${s * 0.32} 0 0Z`} className={className} />
      <path d={`M0 0Q${s * 0.5} ${-s * 0.06} ${s * 0.9} 0`} className="fill-none stroke-leaf-deep" strokeWidth={Math.max(1, s * 0.035)} opacity="0.55" />
    </g>
  );
}

export function Bloom({ x, y, r, petals = 10, colored = petals, className = 'fill-petal', turn = 0 }: { x: number; y: number; r: number; petals?: number; colored?: number; className?: string; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {Array.from({ length: petals }, (_, i) => (
        <ellipse
          key={i}
          cx="0"
          cy={-r * 0.68}
          rx={(r * 2.1) / petals + r * 0.05}
          ry={r * 0.42}
          transform={`rotate(${(360 / petals) * i})`}
          className={i < colored ? `${className} stroke-petal-deep` : 'fill-air-low stroke-leaf-soft'}
          strokeWidth="1"
        />
      ))}
      <circle r={r * 0.36} className="fill-seed-deep" />
      <circle r={r * 0.22} className="fill-soil-deep" />
    </g>
  );
}

export function Sun({ x, y, r, spin = 0 }: { x: number; y: number; r: number; spin?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${spin})`}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M0 ${-r * 1.25}V${-r * 1.55}`} transform={`rotate(${i * 30})`} className="stroke-sun" strokeWidth={r * 0.14} strokeLinecap="round" />
        ))}
      </g>
      <circle r={r} className="fill-sun" />
    </g>
  );
}

export function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M-34 12a13 13 0 0 1 3-25a20 20 0 0 1 37-7a16 16 0 0 1 25 13a10 10 0 0 1 1 19z" className="fill-cloud" />
  );
}

export function Drop({ x, y, r, className = 'fill-water' }: { x: number; y: number; r: number; className?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${r})`} d="M0-1.3C.5-.5.9 0 .9.4a.9.9 0 0 1-1.8 0C-.9 0-.5-.5 0-1.3Z" className={className} />;
}

export function Bee({ x, y, s = 1, flap = 0, flip = false }: { x: number; y: number; s?: number; flap?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="-3" cy="-11" rx="6" ry="10" transform={`rotate(${-20 + flap * 14} -3 -4)`} className="fill-glass stroke-stone" strokeWidth="1" opacity="0.85" />
      <ellipse cx="5" cy="-10" rx="5" ry="9" transform={`rotate(${18 - flap * 14} 5 -4)`} className="fill-glass stroke-stone" strokeWidth="1" opacity="0.85" />
      <ellipse rx="14" ry="9" className="fill-sun" />
      <path d="M-5-8.3V8.3M1-9V9M7-7.8V7.8" className="stroke-outline" strokeWidth="3" />
      <circle cx="14" cy="-1" r="5.5" className="fill-outline" />
      <circle cx="15.5" cy="-2.5" r="1.4" className="fill-glass" />
      <path d="M16-6q2-5 6-5M14-6q0-5 3-7" className="fill-none stroke-outline" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

/** Ground with pebbles, from `top` to the bottom of a 360-wide scene. */
export function Soil({ top, height, children }: { top: number; height: number; children?: ReactNode }) {
  return (
    <g>
      <rect y={top} width="360" height={height - top} className="fill-soil" />
      <path d={`M0 ${top}h360v9q-30 6-60 0t-60 0t-60 0t-60 0t-60 0t-60 0z`} className="fill-soil-deep" />
      {[[34, 40], [92, 96], [322, 52], [250, 118], [150, 132], [305, 150], [46, 150]].map(([x, y]) =>
        top + y! < height - 6 ? <ellipse key={`${x}-${y}`} cx={x} cy={top + y!} rx="7" ry="4.5" className="fill-soil-soft" opacity="0.7" /> : null,
      )}
      {children}
    </g>
  );
}

export function Pot({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w / 2} 0h${w}l${-w * 0.12} ${h}h${-w * 0.76}z`} className="fill-clay" />
      <rect x={-w / 2 - 6} y={-h * 0.08} width={w + 12} height={h * 0.24} rx="4" className="fill-clay-deep" />
    </g>
  );
}

export const Sky = ({ height, className = 'fill-air' }: { height: number; className?: string }) => (
  <rect width="360" height={height} className={className} />
);
