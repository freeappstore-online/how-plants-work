import { useState } from 'react';
import { Cloud, Leaf, Sky } from '../art/parts';
import { useEased } from '../lib/motion';
import { Button, LabFrame, Report } from '../ui';
import type { LabProps } from './types';

type Way = 'wind' | 'fur' | 'tummy' | 'water' | 'pop';
const WAYS: { id: Way; name: string; no: string }[] = [
  { id: 'wind', name: 'Float on the wind', no: 'It has nothing to catch the wind.' },
  { id: 'fur', name: 'Cling to fur', no: 'It has no hooks to hold on with.' },
  { id: 'tummy', name: 'Ride in a bird', no: 'A bird would not find that a tasty snack.' },
  { id: 'water', name: 'Sail on the sea', no: 'It is not built for a long trip in salty water.' },
  { id: 'pop', name: 'Pop out of a pod', no: 'It has no springy pod to fling it.' },
];
const SEEDS: { id: string; name: string; clue: string; way: Way; yes: string }[] = [
  { id: 'dandelion', name: 'Dandelion', clue: 'It is as light as a feather, with a tuft of fine hairs on top.', way: 'wind', yes: 'The hairy tuft works like a parachute and drifts on the breeze.' },
  { id: 'burdock', name: 'Burdock', clue: 'It is covered in tiny curved hooks.', way: 'fur', yes: 'The hooks grab fur and socks. They gave an inventor the idea for hook and loop tape.' },
  { id: 'cherry', name: 'Cherry', clue: 'It is red, soft and juicy, with a hard stone in the middle.', way: 'tummy', yes: 'The bird eats the fruit. The stone, with the seed inside, comes out later, far away.' },
  { id: 'coconut', name: 'Coconut', clue: 'It is big and hard, with a thick husk full of air.', way: 'water', yes: 'The husk floats, so a coconut can drift to a new beach and grow there.' },
  { id: 'gorse', name: 'Gorse', clue: 'Its pod dries in the sun until it is tight like a spring.', way: 'pop', yes: 'Crack! The pod twists open and flings its seeds away.' },
];

function Seed({ id }: { id: string }) {
  if (id === 'dandelion') return (
    <g>
      {Array.from({ length: 13 }, (_, i) => <path key={i} d="M0-10V-46m-5-5l5 5l5-5" transform={`rotate(${-72 + i * 12} 0 -10)`} className="fill-none stroke-glass" strokeWidth="2.2" strokeLinecap="round" />)}
      <path d="M0-10V24" className="stroke-seed-deep" strokeWidth="2.5" />
      <ellipse cy="33" rx="5" ry="12" className="fill-seed-deep" />
    </g>
  );
  if (id === 'burdock') return (
    <g>
      {Array.from({ length: 22 }, (_, i) => <path key={i} d="M0-26V-44q0-7 6-5" transform={`rotate(${i * 16.4})`} className="fill-none stroke-seed-deep" strokeWidth="2.6" strokeLinecap="round" />)}
      <circle r="28" className="fill-seed" />
      <path d="M-14-6l8 6M4-14l6 8M-6 12l10-4M12 8l4 6" className="stroke-seed-deep" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
  if (id === 'cherry') return (
    <g>
      <path d="M0-46Q-6-24-22-4M0-46Q2-20 4 10M0-46Q12-26 26-6" className="fill-none stroke-leaf-deep" strokeWidth="3" />
      <Leaf x={0} y={-46} size={40} angle={-16} />
      {[[-24, 8], [4, 24], [28, 6]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="16" className="fill-danger" /><circle cx={x! - 5} cy={y! - 5} r="4" className="fill-glass" opacity="0.7" /></g>)}
    </g>
  );
  if (id === 'coconut') return (
    <g>
      <ellipse rx="42" ry="36" className="fill-clay-deep" />
      <path d="M-34-16Q0-4 36-14M-40 4Q0 16 40 4M-28 24Q0 32 28 24" className="fill-none stroke-soil-deep" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="-14" cy="-20" r="3.4" className="fill-soil-deep" /><circle cx="-2" cy="-26" r="3.4" className="fill-soil-deep" /><circle cx="2" cy="-15" r="3.4" className="fill-soil-deep" />
    </g>
  );
  return (
    <g>
      <path d="M-44 8Q-30-24 6-22Q38-20 48-4Q26 24-10 22Q-34 22-44 8Z" className="fill-soil-deep" />
      <path d="M-40 6Q0-14 46-4" className="fill-none stroke-seed" strokeWidth="3" />
      {[-20, 0, 20].map((x) => <ellipse key={x} cx={x} cy={x * -0.1 + 4} rx="8" ry="7" className="fill-seed" />)}
    </g>
  );
}

export function TravelLab(props: LabProps) {
  const [sent, setSent] = useState<string[]>([]);
  const [flying, setFlying] = useState(false);
  const [wrong, setWrong] = useState<Way[]>([]);
  const [everWon, setEverWon] = useState(false);
  const index = Math.min(sent.length - (flying ? 1 : 0), SEEDS.length - 1);
  const seed = SEEDS[index]!;
  const t = useEased(flying ? 1 : 0, 1.4);
  const lastOne = sent.length === SEEDS.length;

  const send = (way: Way) => {
    if (flying) return;
    if (way !== seed.way) {
      setWrong([...wrong, way]);
      return;
    }
    const next = [...sent, seed.id];
    setSent(next);
    setFlying(true);
    if (next.length === SEEDS.length) setEverWon(true);
  };
  const nextSeed = () => {
    if (lastOne) setSent([]);
    setWrong([]);
    setFlying(false);
  };
  const path = {
    wind: [t * 170, -Math.sin(t * Math.PI) * 60 - t * 20, t * 40],
    fur: [t * 80, 30 - Math.abs(Math.sin(t * 14)) * 10, 0],
    tummy: [t * 90, -t * 24, 0],
    water: [t * 160, 92 + Math.sin(t * 16) * 4, Math.sin(t * 16) * 8],
    pop: [0, 0, Math.sin(t * 30) * (1 - t) * 10],
  }[seed.way];
  const [dx, dy, turn] = flying ? path : [0, 0, 0];

  let text = seed.clue;
  if (flying) text = `${seed.yes}${lastOne ? ' All five seeds have found new homes!' : ''}`;
  else if (wrong.length) text = `${WAYS.find((w) => w.id === wrong.at(-1))!.no} Look again: ${seed.clue.charAt(0).toLowerCase()}${seed.clue.slice(1)}`;

  return (
    <LabFrame
      {...props}
      title="Seed travel"
      mission="Seeds need to move away from their parent, or they fight for light and water. Work out how each one travels."
      found={everWon}
      facts={[
        'The shape of a seed or fruit is a clue to how it travels.',
        'Wind, water, animals and popping pods all spread seeds.',
        'Moving away gives a baby plant its own light, water and space.',
        'Fruit is a trade. The animal gets food, and the plant gets a ride.',
      ]}
      question={{ id: 'travel', ask: 'You find a seed with a thin, papery wing. How does it probably travel?', options: ['On the wind', 'Inside a bird', 'By sea'], why: 'Maple and sycamore seeds have wings, and they spin through the air like tiny helicopters.' }}
      scene={
        <svg viewBox="0 0 360 280" className="block h-auto w-full" role="img" aria-label={`${seed.name}. ${seed.clue}`}>
          <Sky height={280} />
          <Cloud x={70} y={50} /><Cloud x={300} y={40} s={0.8} />
          <path d="M0 208Q100 180 200 204T360 196V280H0Z" className="fill-leaf-soft" />
          <path d="M0 236Q120 220 240 236T360 230V280H0Z" className={flying && seed.way === 'water' ? 'fill-water' : 'fill-leaf'} />
          {flying && seed.way === 'tummy' ? (
            <g transform={`translate(${150 + dx!} ${140 + dy!})`}>
              <path d="M-60 6l-22-10v20z" className="fill-outline" /><ellipse rx="58" ry="40" className="fill-stone" /><circle cx="48" cy="-26" r="22" className="fill-stone" /><path d="M66-32l24 8l-24 8z" className="fill-petal-deep" /><circle cx="54" cy="-32" r="4" className="fill-outline" /><path d={`M-10-10Q-40 ${-70 + Math.sin(t * 40) * 40} -64-30Q-40 8-10 10z`} className="fill-outline" opacity="0.6" />
            </g>
          ) : null}
          {flying && seed.way === 'fur' ? (
            <g transform={`translate(${150 + dx!} ${190 + dy! * 0.5})`}>
              <path d="M-92-30q-26-20-20-44" className="fill-none stroke-clay" strokeWidth="12" strokeLinecap="round" /><rect x="-92" y="-46" width="130" height="54" rx="26" className="fill-clay" /><path d="M-76 0v30M-52 4v26M6 4v26M26 0v30" className="stroke-clay" strokeWidth="12" strokeLinecap="round" /><circle cx="52" cy="-56" r="28" className="fill-clay" /><path d="M36-76l-6-26l22 14zM62-82l14-20l6 28z" className="fill-clay-deep" /><circle cx="60" cy="-60" r="4" className="fill-outline" /><circle cx="80" cy="-50" r="5" className="fill-outline" />
            </g>
          ) : null}
          <g transform={`translate(${(flying && seed.way === 'tummy' ? 246 : flying && seed.way === 'fur' ? 130 : 110) + dx!} ${(flying && seed.way === 'tummy' ? 136 : 130) + dy!}) rotate(${turn}) scale(${flying ? (seed.way === 'pop' ? 1.5 : 0.62) : 1.5})`}>
            <Seed id={seed.id} />
          </g>
          {flying && seed.way === 'pop' ? [0.5, 0.75, 1, 1.2].map((far, i) => <ellipse key={far} cx={110 + t * far * 180} cy={126 - Math.sin(t * Math.PI) * (110 - i * 14) + t * (112 + i * 6)} rx="9" ry="8" className="fill-seed stroke-seed-deep" strokeWidth="2" />) : null}
          {flying && seed.way === 'wind' ? [80, 120, 170].map((y) => <path key={y} d={`M${40 + t * 60} ${y}h70q14 0 12-11q-5-8-12-2`} className="fill-none stroke-stone" strokeWidth="3" strokeLinecap="round" />) : null}
        </svg>
      }
    >
      <p className="m-0 text-lg font-bold">{seed.name} <span className="text-base font-normal text-muted">seed {index + 1} of {SEEDS.length}</span></p>
      <Report tone={flying ? 'good' : wrong.length ? 'oops' : 'plain'}>{text}</Report>
      {flying ? <div><Button onClick={nextSeed}>{lastOne ? 'Play again' : 'Next seed'}</Button></div> : (
        <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 min-[560px]:grid-cols-1 lg:grid-cols-2">
          {WAYS.map((way) => <Button key={way.id} tone="plain" disabled={wrong.includes(way.id)} onClick={() => send(way.id)}>{way.name}</Button>)}
        </div>
      )}
    </LabFrame>
  );
}
