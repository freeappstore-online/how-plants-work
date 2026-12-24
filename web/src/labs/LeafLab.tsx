import { useState } from 'react';
import { Drop, Sun } from '../art/parts';
import { useClock } from '../lib/motion';
import { LabFrame, Report } from '../ui';
import type { LabProps } from './types';

const POWER = 12;
type Input = 'light' | 'water' | 'air';
const INPUTS: { id: Input; name: string; from: string }[] = [
  { id: 'light', name: 'Sunlight', from: 'caught by green chlorophyll' },
  { id: 'water', name: 'Water', from: 'sent up from the roots' },
  { id: 'air', name: 'Carbon dioxide', from: 'a gas from the air' },
];

/** The scarcest delivery sets the pace, as it does in a real leaf. */
export const sugarSpeed = (given: Record<Input, number>) => Math.min(given.light, given.water, given.air);

export function LeafLab(props: LabProps) {
  const [given, setGiven] = useState<Record<Input, number>>({ light: 8, water: 3, air: 1 });
  const [found, setFound] = useState(false);
  const time = useClock();
  const speed = sugarSpeed(given);
  const spare = POWER - given.light - given.water - given.air;
  const best = speed === POWER / 3;
  const slowest = INPUTS.filter((i) => given[i.id] === speed);
  const change = (id: Input, by: number) => {
    const next = { ...given, [id]: given[id] + by };
    setGiven(next);
    if (sugarSpeed(next) === POWER / 3) setFound(true);
  };

  let text = `The leaf makes ${speed} sugar${speed === 1 ? '' : 's'} a minute. It is waiting for more ${slowest.map((s) => s.name.toLowerCase()).join(' and ')}.`;
  if (best) text = `Top speed! All three arrive together, so the leaf makes ${speed} sugars a minute and lets out oxygen.`;
  else if (speed === 0) text = `The leaf has stopped. It has no ${slowest.map((s) => s.name.toLowerCase()).join(' and no ')}, and it needs all three.`;

  const lane = (id: Input, x: number) =>
    Array.from({ length: given[id] }, (_, i) => {
      const y = 178 - (i % 4) * 22;
      const cx = x + (i >= 4 ? 26 : 0);
      if (id === 'water') return <Drop key={i} x={cx} y={y} r={9} />;
      if (id === 'light') return <g key={i}><Sun x={cx} y={y} r={6.5} /></g>;
      return <g key={i}><circle cx={cx - 8} cy={y} r="5.5" className="fill-danger" /><circle cx={cx + 8} cy={y} r="5.5" className="fill-danger" /><circle cx={cx} cy={y} r="6.5" className="fill-outline" /></g>;
    });

  return (
    <LabFrame
      {...props}
      title="Sugar factory"
      mission={`A leaf makes its own food. Share out ${POWER} helpers so the factory runs as fast as it can.`}
      found={found}
      facts={[
        'Leaves use sunlight to turn water and carbon dioxide into sugar. This is photosynthesis.',
        'Sugar is the plant’s food. It gives energy and builds new stems, roots and flowers.',
        'Oxygen is left over, and the leaf lets it out. You are breathing some of it now.',
        'The factory only goes as fast as its slowest delivery.',
      ]}
      question={{ id: 'leaf', ask: 'A plant has lots of sun and water, but very little carbon dioxide. What happens?', options: ['It makes sugar slowly', 'It makes sugar extra fast', 'It uses soil to make sugar'], why: 'All three are needed, so the one in short supply sets the speed.' }}
      scene={
        <svg viewBox="0 0 360 330" className="block h-auto w-full" role="img" aria-label={`A leaf factory making ${speed} sugars a minute`}>
          <rect width="360" height="330" className="fill-air" />
          <path d="M14 196C40 84 130 70 180 72S330 84 346 190C330 290 250 312 176 310S30 292 14 196Z" className="fill-leaf-soft stroke-leaf" strokeWidth="6" />
          <path d="M14 196H96M264 196H346" className="stroke-leaf" strokeWidth="3" opacity="0.4" />
          <g>{lane('light', 78)}</g>
          <g>{lane('water', 168)}</g>
          <g>{lane('air', 254)}</g>
          <path d="M96 198L136 218M180 194V204M266 198L224 218" className="fill-none stroke-leaf-deep" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 9" strokeDashoffset={-time * speed * 8} />
          <ellipse cx="180" cy="242" rx="78" ry="34" className="fill-leaf" />
          {[-44, -22, 0, 22, 44].map((x) => (
            <g key={x}>{[0, 7, 14].map((y) => <rect key={y} x={180 + x - 9} y={232 + y} width="18" height="5" rx="2.5" className="fill-leaf-deep" />)}</g>
          ))}
          {Array.from({ length: speed * 2 }, (_, i) => {
            const t = (time * (0.12 + speed * 0.05) + i / (speed * 2)) % 1;
            return i % 2 ? (
              <g key={i} opacity={1 - t * 0.8} transform={`translate(${252 + t * 76} ${232 - t * 150})`}><circle cx="-4" r="5" className="fill-glass stroke-water" strokeWidth="1.5" /><circle cx="4" r="5" className="fill-glass stroke-water" strokeWidth="1.5" /></g>
            ) : (
              <rect key={i} x={-7} y={-7} width="14" height="14" rx="3" transform={`translate(${108 - t * 78} ${236 + t * 66}) rotate(${t * 90})`} className="fill-glass stroke-petal-deep" strokeWidth="2.5" />
            );
          })}
          <text x="24" y="322" className="fill-ink text-[13px] font-bold">Sugar out</text>
          <text x="336" y="66" textAnchor="end" className="fill-ink text-[13px] font-bold">Oxygen out</text>
        </svg>
      }
    >
      <div className="flex flex-col gap-2">
        {INPUTS.map((input) => (
          <div key={input.id} className="flex items-center gap-2 rounded-xl border-2 border-line px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="m-0 text-base font-bold">{input.name}</p>
              <p className="m-0 text-sm text-muted">{input.from}</p>
            </div>
            <button type="button" aria-label={`Less ${input.name.toLowerCase()}`} disabled={given[input.id] === 0} onClick={() => change(input.id, -1)} className="size-11 shrink-0 cursor-pointer rounded-full border-2 border-line-strong bg-paper text-2xl leading-none font-bold text-ink disabled:cursor-default disabled:opacity-40">−</button>
            <span className="w-7 text-center text-xl font-bold tabular-nums">{given[input.id]}</span>
            <button type="button" aria-label={`More ${input.name.toLowerCase()}`} disabled={spare === 0 || given[input.id] === 8} onClick={() => change(input.id, 1)} className="size-11 shrink-0 cursor-pointer rounded-full border-2 border-line-strong bg-paper text-2xl leading-none font-bold text-ink disabled:cursor-default disabled:opacity-40">+</button>
          </div>
        ))}
      </div>
      <p className="m-0 text-base font-bold">Helpers to share: {spare}</p>
      <Report tone={best ? 'good' : 'plain'}>{text}</Report>
    </LabFrame>
  );
}
