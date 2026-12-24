import { useState } from 'react';
import { Cloud, Drop, Leaf, Sky, Soil, Sun } from '../art/parts';
import { useEased } from '../lib/motion';
import { Button } from '../ui';
import { LabFrame } from './LabFrame';
import type { LabProps } from './types';

type Need = 'water' | 'air' | 'warmth' | 'light';
type Setup = Record<Need, boolean>;
const NEEDS: { id: Need; name: string; on: string; off: string }[] = [
  { id: 'water', name: 'Water', on: 'damp soil', off: 'dry soil' },
  { id: 'air', name: 'Air', on: 'crumbly soil', off: 'flooded' },
  { id: 'warmth', name: 'Warmth', on: 'cosy', off: 'fridge cold' },
  { id: 'light', name: 'Light', on: 'sunny', off: 'dark cupboard' },
];

export function seedResult(s: Setup): { sprouts: boolean; text: string } {
  if (!s.water) return { sprouts: false, text: 'Nothing. The seed stayed dry, so it stayed asleep. Water makes a seed swell and split its coat.' };
  if (!s.air) return { sprouts: false, text: 'Nothing. The soil was flooded. Seeds breathe, and there was no air left for this one.' };
  if (!s.warmth) return { sprouts: false, text: 'Nothing. It was too cold, so the seed kept waiting for spring.' };
  if (s.light) return { sprouts: true, text: 'It woke up! But did it really need all four? Try switching one off.' };
  return { sprouts: true, text: 'It woke up in the dark! A bean seed carries its own packed lunch, so it can start without light.' };
}

export function SeedLab(props: LabProps) {
  const [setup, setSetup] = useState<Setup>({ water: false, air: true, warmth: false, light: true });
  const [tries, setTries] = useState<{ setup: Setup; sprouts: boolean }[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const last = tries[0];
  const grown = useEased(last?.sprouts ? 1 : 0, 1.6);

  const wait = () => {
    const result = seedResult(setup);
    setTries([{ setup, sprouts: result.sprouts }, ...tries].slice(0, 5));
    setMessage(result.text);
  };
  const flip = (id: Need) => {
    const next = { ...setup, [id]: !setup[id] };
    // Flooded soil is wet, and dry soil has air in it.
    if (id === 'air' && !next.air) next.water = true;
    if (id === 'water' && !next.water) next.air = true;
    setSetup(next);
    // A new test needs a new seed.
    if (last?.sprouts) setTries([{ ...last, sprouts: false }, ...tries]);
    setMessage('Now wait a week to see what happens.');
  };
  const root = Math.min(1, grown * 2);
  const shoot = Math.max(0, grown * 2 - 1);

  return (
    <LabFrame
      {...props}
      title="Wake the seed"
      mission="This bean is asleep. Find out which things it must have to wake up. One of them is a trick!"
      ratio={360 / 300}
      said={message}
      tone={last?.sprouts ? 'good' : message?.startsWith('Nothing') ? 'oops' : 'plain'}
      won={!!last?.sprouts && !last.setup.light}
      facts={[
        'A bean seed needs water, air and warmth to wake up. This is called germination.',
        'It does not need light yet, because food is stored inside the seed.',
        'The root comes out first, to find water. Then the shoot pushes up to find light.',
        'Some tiny seeds, like begonias, are different. They do need light to start.',
      ]}
      question={{ id: 'seed', ask: 'Which part of a bean comes out of the seed first?', options: ['The root', 'The leaves', 'The flower'], why: 'The root goes down first, so the baby plant can drink and hold on.' }}
      scene={
        <svg viewBox="0 0 360 300" className="block size-full" role="img" aria-label={`A bean seed in ${setup.water ? 'damp' : 'dry'} soil. ${grown > 0.5 ? 'It has sprouted.' : 'It is asleep.'}`}>
          <Sky height={130} className={setup.light ? 'fill-air' : 'fill-night'} />
          {setup.light ? <><Sun x={300} y={46} r={20} /><Cloud x={92} y={46} s={0.8} /></> : null}
          <Soil top={118} height={300} />
          {!setup.air ? <rect y="108" width="360" height="192" className="fill-water" opacity="0.45" /> : null}
          {setup.water && setup.air ? [[60, 180], [120, 250], [240, 236], [300, 186], [262, 160], [88, 214]].map(([x, y]) => <Drop key={x} x={x!} y={y!} r={6} className="fill-water-soft" />) : null}
          {!setup.water ? <path d="M40 128l12 26l-8 18M286 130l-10 30l14 22M206 128l6 20" className="fill-none stroke-soil-deep" strokeWidth="3" strokeLinecap="round" /> : null}
          <g transform="translate(24 24)">
            <rect x="-7" y="-8" width="14" height="58" rx="7" className="fill-glass stroke-stone" strokeWidth="2" />
            <circle cy="50" r="10" className={setup.warmth ? 'fill-danger' : 'fill-water'} />
            <rect x="-3" y={setup.warmth ? 4 : 32} width="6" height={setup.warmth ? 46 : 18} rx="3" className={setup.warmth ? 'fill-danger' : 'fill-water'} />
          </g>
          <g transform="translate(180 196)">
            <path d="M6 12C10 40 -8 58 4 92" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - root} className="fill-none stroke-root" strokeWidth="7" strokeLinecap="round" opacity={root > 0.02 ? 1 : 0} />
            {root > 0.8 ? <path d="M3 48l-22 12M1 58l20 12M0 72l-16 12" className="fill-none stroke-root" strokeWidth="3" strokeLinecap="round" /> : null}
            <path d="M4 -8C6 -40 -10 -70 0 -112" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - shoot} className="fill-none stroke-leaf" strokeWidth="8" strokeLinecap="round" opacity={shoot > 0.02 ? 1 : 0} />
            {shoot > 0.7 ? <><Leaf x={0} y={-108} size={46 * shoot} angle={-28} /><Leaf x={0} y={-108} size={46 * shoot} angle={208} /></> : null}
            <g transform={`rotate(-14) scale(${setup.water ? 1.12 : 1})`}>
              <path d="M-34 0C-34 -22 -12 -24 2 -16C14 -10 20 -20 30 -8C42 8 22 24 0 22C-20 22 -34 16 -34 0Z" className="fill-seed stroke-seed-deep" strokeWidth="2.5" />
              <path d="M-4 14q8 4 14 0" className="fill-none stroke-seed-deep" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      }
    >
      <div className="grid grid-cols-2 gap-1.5 short:grid-cols-4">
        {NEEDS.map((need) => (
          <button
            key={need.id}
            type="button"
            role="switch"
            aria-checked={setup[need.id]}
            onClick={() => flip(need.id)}
            className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3 py-0.5 text-left leading-tight text-ink select-none short:px-2 ${setup[need.id] ? 'border-accent bg-accent-soft' : 'border-line bg-paper active:bg-panel'}`}
          >
            <span className="min-w-0">
              <span className="block text-base font-bold">{need.name}</span>
              <span className="block text-sm text-muted">{setup[need.id] ? need.on : need.off}</span>
            </span>
            <span aria-hidden="true" className={`flex h-6 w-10 shrink-0 rounded-full p-1 short:hidden ${setup[need.id] ? 'justify-end bg-accent' : 'justify-start bg-line-strong'}`}>
              <span className="size-4 rounded-full bg-paper" />
            </span>
          </button>
        ))}
      </div>
      <Button onClick={wait}>Wait one week</Button>
    </LabFrame>
  );
}
