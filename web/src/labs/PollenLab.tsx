import { useState } from 'react';
import { Bee, Bloom, Cloud, Leaf, Sky } from '../art/parts';
import { useClock, useEased } from '../lib/motion';
import { BEST_FLIGHTS, FLOWERS, fly, flowerOf, type Trip } from '../lib/pollen';
import { Button } from '../ui';
import { LabFrame } from './LabFrame';
import type { LabProps } from './types';

const NAME = { rose: 'pink', yellow: 'yellow' };
const START: Trip = { at: null, done: [], flights: 0 };

export function PollenLab(props: LabProps) {
  const [trip, setTrip] = useState<Trip>(START);
  const [message, setMessage] = useState<string | null>(null);
  const [good, setGood] = useState(true);
  const time = useClock();
  const here = flowerOf(trip.at);
  const x = useEased(here ? here.x + 4 : 30, 4);
  const y = useEased(here ? here.y - 30 : 40, 4);
  const won = trip.done.length === FLOWERS.length;

  const visit = (id: string) => {
    if (won) return;
    if (trip.at === id) {
      setMessage('The bee is already on this flower. It has to fly to another one.');
      return;
    }
    const from = here;
    const to = flowerOf(id)!;
    const next = fly(trip, id);
    const worked = next.done.length > trip.done.length;
    setTrip(next);
    setGood(worked || !from || from.kind === to.kind);
    if (next.done.length === FLOWERS.length) {
      setMessage(next.flights === BEST_FLIGHTS ? `Every flower is making seeds, in ${next.flights} flights. That is the fewest possible!` : `Every flower is making seeds! You used ${next.flights} flights. Can you do it in ${BEST_FLIGHTS}?`);
    } else if (worked) setMessage(`It worked! ${NAME[to.kind] === 'pink' ? 'Pink' : 'Yellow'} pollen from another plant landed here. Now this flower can make seeds.`);
    else if (!from) setMessage('The bee sips sweet nectar and gets dusty with pollen. Where should it go next?');
    else if (from.kind !== to.kind) setMessage(`No luck. Pollen from a ${NAME[from.kind]} flower cannot make seeds in a ${NAME[to.kind]} one.`);
    else setMessage('This flower already has its pollen, but the bee picked up some more.');
  };

  return (
    <LabFrame
      {...props}
      title="Pollen delivery"
      mission="Flowers cannot walk, so a bee carries their pollen. Tap a flower to fly there. Help them all make seeds."
      ratio={360 / 300}
      said={message}
      tone={!good ? 'oops' : trip.done.length ? 'good' : 'plain'}
      won={won}
      facts={[
        'Pollen is a fine dust made by flowers. A flower needs some to make seeds.',
        'Pollen only works on the same kind of plant.',
        'Colour, smell and sweet nectar are adverts. They bring bees, butterflies, birds and bats.',
        'Grass and many trees use the wind instead. Their flowers are small and plain.',
        'After pollen lands, the petals fall and part of the flower swells into a fruit with seeds inside.',
      ]}
      question={{ id: 'pollen', ask: 'Why do many flowers have bright petals and sweet nectar?', options: ['To bring animals that carry pollen', 'To keep the plant warm', 'To scare bees away'], why: 'The animals get a snack, and the plant gets its pollen carried.' }}
      scene={
        <>
          <svg viewBox="0 0 360 300" className="block size-full" aria-hidden="true">
            <Sky height={300} />
            <Cloud x={270} y={40} />
            <Cloud x={120} y={34} s={0.7} />
            <path d="M0 214Q90 186 180 208T360 198V300H0Z" className="fill-leaf-soft" />
            <path d="M0 246Q100 226 200 244T360 236V300H0Z" className="fill-leaf" />
            {FLOWERS.map((f, i) => {
              const done = trip.done.includes(f.id);
              return (
                <g key={f.id}>
                  <path d={`M${f.x} ${f.y}Q${f.x + (i % 2 ? 8 : -8)} ${(f.y + 270) / 2} ${f.x} 276`} className="fill-none stroke-leaf-deep" strokeWidth="5" strokeLinecap="round" />
                  <Leaf x={f.x} y={236} size={34} angle={-30} />
                  <Leaf x={f.x} y={244} size={34} angle={208} />
                  {done ? (
                    <g>
                      <path d={`M${f.x} ${f.y - 16}c16 0 20 16 16 28c-4 10-28 10-32 0c-4-12 0-28 16-28z`} className={f.kind === 'rose' ? 'fill-rose-deep' : 'fill-petal-deep'} />
                      {[-7, 0, 7].map((s) => <circle key={s} cx={f.x + s} cy={f.y + 4 - Math.abs(s) * 0.5} r="2.6" className="fill-seed-deep" />)}
                      <path d={`M${f.x - 10} ${f.y + 34}q-8 6-2 12M${f.x + 12} ${f.y + 40}q8 4 4 12`} className={`fill-none ${f.kind === 'rose' ? 'stroke-rose' : 'stroke-petal'}`} strokeWidth="6" strokeLinecap="round" />
                    </g>
                  ) : <Bloom x={f.x} y={f.y} r={f.kind === 'rose' ? 30 : 27} petals={f.kind === 'rose' ? 6 : 12} className={f.kind === 'rose' ? 'fill-rose' : 'fill-petal'} />}
                </g>
              );
            })}
            <Bee x={x} y={y + Math.sin(time * 5) * 3} s={1.15} flap={Math.sin(time * 40)} />
            {here ? [0, 1, 2, 3].map((i) => <circle key={i} cx={x - 8 + i * 5} cy={y + 9 + (i % 2) * 3 + Math.sin(time * 5) * 3} r="2.6" className={here.kind === 'rose' ? 'fill-rose-deep' : 'fill-petal'} />) : null}
          </svg>
          {FLOWERS.map((f, i) => (
            <button
              key={f.id}
              type="button"
              disabled={won}
              aria-label={`Fly to ${NAME[f.kind]} flower ${i + 1}${trip.done.includes(f.id) ? ', making seeds' : ''}${trip.at === f.id ? ', the bee is here' : ''}`}
              onClick={() => visit(f.id)}
              className="absolute h-1/3 w-1/6 min-w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full disabled:cursor-default"
              // Placed over the drawn flower.
              style={{ left: `${(f.x / 360) * 100}%`, top: `${(f.y / 300) * 100}%` }}
            />
          ))}
        </>
      }
    >
      <div className="flex items-center gap-3">
        <p className="m-0 flex-1 rounded-xl bg-panel px-3 py-1 text-[0.95rem] leading-snug text-muted">
          Making seeds <strong className="text-ink">{trip.done.length} of {FLOWERS.length}</strong><br />Flights <strong className="text-ink">{trip.flights}</strong>
        </p>
        <Button className="flex-1" tone="plain" onClick={() => { setTrip(START); setGood(true); setMessage(null); }}>Start again</Button>
      </div>
    </LabFrame>
  );
}
