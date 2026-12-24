import { useState } from 'react';
import { Drop, Sun } from '../art/parts';
import { useFlow } from '../lib/motion';
import { LabFrame } from './LabFrame';
import type { LabProps } from './types';

const POWER = 12;
type Input = 'light' | 'water' | 'air';
const INPUTS: { id: Input; name: string }[] = [
  { id: 'light', name: 'Sunlight' },
  { id: 'water', name: 'Water' },
  { id: 'air', name: 'Carbon dioxide' },
];

/** The scarcest delivery sets the pace, as it does in a real leaf. */
export const sugarSpeed = (given: Record<Input, number>) => Math.min(given.light, given.water, given.air);

function Step({ label, sign, disabled, onClick }: { label: string; sign: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="flex size-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ink select-none disabled:cursor-default disabled:opacity-35">
      <span className="flex size-9 items-center justify-center rounded-full border-2 border-line-strong bg-paper pb-0.5 text-2xl leading-none font-bold">{sign}</span>
    </button>
  );
}

export function LeafLab(props: LabProps) {
  const [given, setGiven] = useState<Record<Input, number>>({ light: 8, water: 3, air: 1 });
  const [touched, setTouched] = useState(false);
  const speed = sugarSpeed(given);
  const flow = useFlow(speed);
  const spare = POWER - given.light - given.water - given.air;
  const best = speed === POWER / 3;
  const slowest = INPUTS.filter((i) => given[i.id] === speed);
  const change = (id: Input, by: number) => {
    setTouched(true);
    setGiven({ ...given, [id]: given[id] + by });
  };

  let text = `The leaf makes ${speed} sugar${speed === 1 ? '' : 's'} a minute. It is waiting for more ${slowest.map((s) => s.name.toLowerCase()).join(' and ')}.${spare === 0 && slowest.length === 1 ? ' Take a helper from something else.' : ''}`;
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
      ratio={360 / 330}
      said={touched ? text : null}
      tone={best ? 'good' : 'plain'}
      won={best}
      facts={[
        'Green chlorophyll in leaves catches sunlight. It powers photosynthesis: turning water and carbon dioxide into sugar.',
        'Sugar is the plant’s food. It gives energy and builds new stems, roots and flowers.',
        'Oxygen is left over, and the leaf lets it out. You are breathing some of it now.',
        'The factory only goes as fast as its slowest delivery.',
      ]}
      question={{ id: 'leaf', ask: 'A plant has lots of sun and water, but very little carbon dioxide. What happens?', options: ['It makes sugar slowly', 'It makes sugar extra fast', 'It uses soil to make sugar'], why: 'All three are needed, so the one in short supply sets the speed.' }}
      scene={
        <>
        <svg viewBox="0 0 360 330" className="block size-full" role="img" aria-label={`A leaf factory making ${speed} sugars a minute`}>
          <rect width="360" height="330" className="fill-air" />
          <path d="M14 196C40 84 130 70 180 72S330 84 346 190C330 290 250 312 176 310S30 292 14 196Z" className="fill-leaf-soft stroke-leaf" strokeWidth="6" />
          <path d="M14 196H96M264 196H346" className="stroke-leaf" strokeWidth="3" opacity="0.4" />
          <g>{lane('light', 78)}</g>
          <g>{lane('water', 168)}</g>
          <g>{lane('air', 254)}</g>
          <path d="M96 198L136 218M180 194V204M266 198L224 218" className="fill-none stroke-leaf-deep" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 9" strokeDashoffset={-flow * 8} />
          <ellipse cx="180" cy="242" rx="78" ry="34" className="fill-leaf" />
          {[-44, -22, 0, 22, 44].map((x) => (
            <g key={x}>{[0, 7, 14].map((y) => <rect key={y} x={180 + x - 9} y={232 + y} width="18" height="5" rx="2.5" className="fill-leaf-deep" />)}</g>
          ))}
          {Array.from({ length: speed * 2 }, (_, i) => {
            const t = (flow * 0.08 + i / (speed * 2)) % 1;
            return i % 2 ? (
              <g key={i} opacity={1 - t * 0.8} transform={`translate(${252 + t * 76} ${232 - t * 150})`}><circle cx="-4" r="5" className="fill-glass stroke-water" strokeWidth="1.5" /><circle cx="4" r="5" className="fill-glass stroke-water" strokeWidth="1.5" /></g>
            ) : (
              <rect key={i} x={-7} y={-7} width="14" height="14" rx="3" transform={`translate(${108 - t * 78} ${236 + t * 66}) rotate(${t * 90})`} className="fill-glass stroke-petal-deep" strokeWidth="2.5" />
            );
          })}
        </svg>
        <p className="absolute top-1 right-2 m-0 text-sm leading-tight font-bold">Oxygen out</p>
        <p className="absolute bottom-1 left-2 m-0 text-sm leading-tight font-bold">Sugar out</p>
        </>
      }
    >
      <p className="m-0 text-center text-[0.95rem] font-bold">Helpers left to share: {spare}</p>
      <div className="grid gap-1.5 short:grid-cols-3">
        {INPUTS.map((input) => (
          <div key={input.id} className="flex items-center gap-2 rounded-xl border-2 border-line pl-3 short:flex-col short:gap-0 short:px-1">
            <p className="m-0 min-w-0 flex-1 text-base leading-tight font-bold short:text-[0.95rem]">{input.name}</p>
            <div className="flex items-center">
              <Step label={`Less ${input.name.toLowerCase()}`} sign="−" disabled={given[input.id] === 0} onClick={() => change(input.id, -1)} />
              <span className="w-7 text-center text-xl font-bold tabular-nums">{given[input.id]}</span>
              <Step label={`More ${input.name.toLowerCase()}`} sign="+" disabled={spare === 0 || given[input.id] === 8} onClick={() => change(input.id, 1)} />
            </div>
          </div>
        ))}
      </div>
    </LabFrame>
  );
}
