import { type PointerEvent, useState } from 'react';
import { Leaf, Sun } from '../art/parts';
import { FLOOR, growTip, reachedLight, SEEDLING, SHELVES, type Tip } from '../lib/chase';
import { useFrames } from '../lib/motion';
import { Button } from '../ui';
import { LabFrame } from './LabFrame';
import type { LabProps } from './types';

export function LightLab(props: LabProps) {
  const [lamp, setLamp] = useState(180);
  const [growing, setGrowing] = useState(false);
  const [trail, setTrail] = useState<Tip[]>([{ x: 180, y: FLOOR }, SEEDLING]);
  const tip = trail.at(-1)!;
  const won = reachedLight(tip);

  useFrames(growing && !won, (seconds) => {
    const next = growTip(tip, lamp, seconds);
    const anchor = trail.at(-2)!;
    // Keep a bend point every few pixels, and slide the tip in between.
    const far = Math.hypot(next.x - anchor.x, next.y - anchor.y) > 7;
    setTrail(far ? [...trail, next] : [...trail.slice(0, -1), next]);
    if (reachedLight(next)) setGrowing(false);
  });
  const restart = () => {
    setTrail([{ x: 180, y: FLOOR }, SEEDLING]);
    setGrowing(false);
  };
  /** Drag the lamp itself, anywhere on the picture. */
  const drag = (e: PointerEvent<SVGSVGElement>) => {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.getBoundingClientRect();
    setLamp(Math.round(Math.max(30, Math.min(330, ((e.clientX - box.left) / box.width) * 360)) / 5) * 5);
  };
  const pull = Math.max(-1, Math.min(1, (lamp - tip.x) / 40));
  const stuck = SHELVES.some((s) => Math.abs(tip.y - s.y - 8) < 0.6 && (tip.x < s.gap[0] || tip.x > s.gap[1]));
  let text: string | null = trail.length > 2 ? 'Paused. Press Keep growing when you are ready.' : null;
  if (won) text = 'You led the bean to the top! It had no eyes and no muscles. It bent by growing.';
  else if (stuck) text = 'Bump! Glass lets light through but not a stem. Slide the lamp over the gap.';
  else if (growing) text = Math.abs(pull) < 0.2 ? 'The light is right above, so both sides grow the same and the stem goes straight up.' : `Light from the ${pull > 0 ? 'right' : 'left'}. The shady side grows longer, so the stem bends to the light.`;

  const leafSpots = trail.filter((_, i) => i > 3 && i % 9 === 0);
  const cell = (side: number) => 18 + 12 * Math.max(0, side);

  return (
    <LabFrame
      {...props}
      title="Chase the light"
      mission="Press Start growing, then drag the lamp. Lead the bean through every gap in the glass, up to the top."
      ratio={360 / 330}
      said={text}
      tone={won ? 'good' : stuck ? 'oops' : 'plain'}
      won={won}
      facts={[
        'Plants grow towards light. This is called phototropism.',
        'A growing signal called auxin gathers on the shady side of the stem.',
        'The cells there stretch longer, and that pushes the tip over to the bright side.',
        'Roots do the opposite job. They sense which way is down and grow that way.',
      ]}
      question={{ id: 'light', ask: 'A plant on a windowsill leans to the window. Which side of its stem grew longer?', options: ['The shady side', 'The sunny side', 'Both the same'], why: 'The shady side stretches more, and that tips the plant towards the light.' }}
      scene={
        <>
        <svg viewBox="0 0 360 330" className="block size-full cursor-grab touch-none" onPointerDown={drag} onPointerMove={drag} role="img" aria-label={`A bean growing in a box with three glass shelves. The lamp is ${lamp < tip.x - 15 ? 'to the left' : lamp > tip.x + 15 ? 'to the right' : 'straight above'}.`}>
          <rect width="360" height="330" className="fill-air-low" />
          <path d={`M${lamp} 26L${lamp - 74} 300H${lamp + 74}Z`} className="fill-sun" opacity="0.22" />
          <Sun x={lamp} y={24} r={13} />
          <path d="M18 60V300H342V60" className="fill-none stroke-clay" strokeWidth="10" strokeLinejoin="round" />
          {SHELVES.map(({ y, gap }) => (
            <g key={y}>
              <rect x="23" y={y - 4} width={gap[0] - 23} height="8" rx="2" className="fill-glass stroke-water" strokeWidth="1.5" />
              <rect x={gap[1]} y={y - 4} width={337 - gap[1]} height="8" rx="2" className="fill-glass stroke-water" strokeWidth="1.5" />
            </g>
          ))}
          <path d="M150 262h60l-7 34h-46z" className="fill-clay-deep" />
          <ellipse cx="180" cy="262" rx="30" ry="5" className="fill-soil-deep" />
          <polyline points={trail.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} className="fill-none stroke-leaf" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {leafSpots.map((p, i) => <Leaf key={i} x={p.x} y={p.y} size={20} angle={i % 2 ? 200 : -20} />)}
          <Leaf x={tip.x} y={tip.y} size={24} angle={-50 + pull * 30} />
          <Leaf x={tip.x} y={tip.y} size={24} angle={230 + pull * 30} />
          {/* A close look at the cells on each side of the stem. */}
          <g transform="translate(62 268)">
            <circle r="34" className="fill-paper stroke-line-strong" strokeWidth="2" />
            <g transform={`rotate(${pull * 16})`}>
              {[-1, 0, 1].map((n) => <rect key={n} x="-15" y={n * (cell(pull) * 0.62) - cell(pull) * 0.28} width="13" height={cell(pull) * 0.56} rx="3" className="fill-leaf-soft stroke-leaf-deep" strokeWidth="1.5" />)}
              {[-1, 0, 1].map((n) => <rect key={n} x="2" y={n * (cell(-pull) * 0.62) - cell(-pull) * 0.28} width="13" height={cell(-pull) * 0.56} rx="3" className="fill-leaf-soft stroke-leaf-deep" strokeWidth="1.5" />)}
            </g>
          </g>
        </svg>
        <p className="pointer-events-none absolute right-2 bottom-0 m-0 text-sm leading-tight font-bold">Stem cells up close</p>
        </>
      }
    >
      <input type="range" aria-label="Move the lamp" min={30} max={330} step={5} value={lamp} onChange={(e) => setLamp(Number(e.target.value))} className="m-0 h-11 w-full cursor-pointer accent-accent" />
      <div className="grid grid-cols-2 gap-2">
        <Button disabled={won} onClick={() => setGrowing(!growing)}>{growing ? 'Pause' : trail.length > 2 && !won ? 'Keep growing' : 'Start growing'}</Button>
        <Button tone="plain" onClick={restart}>Plant a new bean</Button>
      </div>
    </LabFrame>
  );
}
