import { PageHeader } from '@freeappstore/sdk/ui';
import { useState } from 'react';
import { GardenPlant } from '../art/GardenPlant';
import { Cloud, Pot, Sun } from '../art/parts';
import { addWater, type GardenState, nextDay, plant, SPECIES, type SpeciesId, speciesOf, type Spot, stageOf } from '../lib/garden';
import { useEased } from '../lib/motion';
import { addTo, setBed, useProgress } from '../lib/progress';
import { TopBar } from '../topbar';
import { Button, Fit, Pick, Say, Screen, Split } from '../ui';

const SPOTS: { id: Spot; name: string }[] = [{ id: 'sunny', name: 'Full sun' }, { id: 'bright', name: 'Some sun' }, { id: 'shady', name: 'Shade' }];

function waterWord(water: number) {
  if (water < 12) return 'bone dry';
  if (water < 35) return 'nearly dry';
  if (water < 70) return 'damp';
  return water < 89 ? 'wet' : 'soggy';
}

function Scene({ garden }: { garden: GardenState }) {
  const grown = useEased(garden.growth / 100, 3);
  const stage = stageOf(garden);
  const droop = useEased(stage === 'gone' ? 1 : Math.max(0, (60 - garden.health) / 60), 3);
  const shade = garden.spot === 'shady';
  return (
    <svg viewBox="0 0 360 310" className="block size-full" role="img" aria-label={`${speciesOf(garden.species).name}, day ${garden.day}. Soil is ${waterWord(garden.water)}.`}>
      <rect width="360" height="310" className={shade ? 'fill-air-low' : 'fill-air'} />
      {garden.spot === 'sunny' ? <Sun x={62} y={56} r={26} /> : null}
      {garden.spot === 'bright' ? <><Sun x={62} y={56} r={22} /><Cloud x={84} y={68} s={0.9} /></> : null}
      {shade ? <path d="M0 0H360V44Q322 74 284 46T200 52T118 44T44 54T0 48Z" className="fill-leaf-deep" /> : null}
      <path d="M0 262H360V310H0Z" className="fill-clay-deep" opacity="0.5" />
      <g transform="translate(180 208)">
        <GardenPlant kind={garden.species} grown={stage === 'finished' ? 1 : Math.min(0.995, grown)} droop={droop} pale={stage === 'gone' || (shade && !speciesOf(garden.species).spots.includes('shady'))} />
      </g>
      <Pot x={180} y={210} w={104} h={74} />
      <ellipse cx="180" cy="208" rx="52" ry="7" className={garden.water > 35 ? 'fill-soil-deep' : 'fill-soil-soft'} />
      {garden.growth === 0 ? <ellipse cx="180" cy="205" rx="9" ry="5" className="fill-seed stroke-seed-deep" strokeWidth="2" /> : null}
    </svg>
  );
}

function Meter({ name, value, word, bar }: { name: string; value: number; word: string; bar: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.95rem] leading-tight font-bold">{name}</dt>
      <dd aria-hidden="true" className="m-0"><svg viewBox="0 0 100 8" preserveAspectRatio="none" className="block h-2 w-full rounded-full"><rect width="100" height="8" className="fill-line" /><rect width={value} height="8" className={bar} /></svg></dd>
      <dd className="m-0 text-sm leading-tight text-muted">{word}</dd>
    </div>
  );
}

export function Garden() {
  const { value } = useProgress();
  const beds = value.beds ?? [];
  const [open, setOpen] = useState<SpeciesId | null>(null);
  const garden = beds.find((b) => b.species === open);

  if (!garden)
    return (
      <Screen>
        <PageHeader title="Garden" />
        <TopBar title="Pick a plant to grow" />
        <ul className="m-0 grid flex-1 list-none grid-cols-2 grid-rows-2 gap-2 p-0 landscape:grid-cols-4 landscape:grid-rows-1 lg:max-h-[30rem] lg:gap-4">
          {SPECIES.map((s) => {
            const bed = beds.find((b) => b.species === s.id);
            const stage = bed ? stageOf(bed) : null;
            return (
              <li key={s.id} className="flex">
                <button
                  type="button"
                  onClick={() => {
                    if (!bed) setBed(plant(s.id));
                    setOpen(s.id);
                  }}
                  className="flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-line bg-paper p-0 text-left text-ink select-none hover:border-accent active:bg-panel"
                >
                  <span className="relative block min-h-20 w-full flex-1 bg-air">
                    <svg viewBox="-80 -186 160 204" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 size-full" aria-hidden="true"><GardenPlant kind={s.id} grown={bed && stage !== 'finished' ? Math.max(0.12, Math.min(0.995, bed.growth / 100)) : 1} droop={stage === 'gone' ? 1 : 0} pale={stage === 'gone'} /><rect x="-400" y="0" width="800" height="18" className="fill-soil" /></svg>
                  </span>
                  <span className="block px-3 py-1.5 short:px-2 short:py-0.5">
                    <span className="block text-lg leading-tight font-bold">{s.name}{value.seeds.includes(s.id) ? <span className="text-success"> ✓<span className="sr-only"> grown</span></span> : null}</span>
                    <span className="block min-h-[2.4em] text-[0.95rem] leading-tight text-muted">{!bed ? s.likes : stage === 'finished' ? 'Fully grown' : stage === 'gone' ? 'Died. Try again' : `Day ${bed.day}. Keep growing`}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Screen>
    );

  const kind = speciesOf(garden.species);
  const stage = stageOf(garden);
  const over = stage === 'finished' || stage === 'gone';
  const step = () => {
    const next = nextDay(garden);
    setBed(next);
    if (stageOf(next) === 'finished') addTo('seeds', garden.species);
  };

  return (
    <Screen>
      <h1 tabIndex={-1} data-fas-page-heading="" className="sr-only m-0 text-2xl font-bold outline-none lg:not-sr-only">{kind.name}, day {garden.day}</h1>
      <TopBar title={`${kind.name}, day ${garden.day}`} back={{ label: 'All plants', onClick: () => setOpen(null) }} />
      <Split picture={<Fit ratio={360 / 310}><Scene garden={garden} /></Fit>}>
        <dl className="m-0 grid grid-cols-3 gap-3">
          <Meter name="Water" value={garden.water} word={waterWord(garden.water)} bar="fill-water" />
          <Meter name="Health" value={garden.health} word={garden.health >= 70 ? 'strong' : garden.health >= 35 ? 'struggling' : garden.health > 0 ? 'very weak' : 'gone'} bar="fill-leaf" />
          <Meter name="Growth" value={garden.growth} word={`${Math.round(garden.growth)} of 100`} bar="fill-petal" />
        </dl>
        <Say text={garden.day === 0 ? `${garden.note} It likes: ${kind.likes.toLowerCase()}.` : stage === 'finished' ? `${garden.note} ${kind.fact}` : garden.note} tone={stage === 'finished' ? 'good' : stage === 'gone' || garden.health < 50 ? 'oops' : 'plain'} />
        {over ? (
          <div className="grid grid-cols-2 gap-2">
            <Button tone="plain" onClick={() => setBed(plant(garden.species))}>Grow it again</Button>
            <Button onClick={() => setOpen(null)}>All plants</Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 short:gap-1.5">
            <Pick label="Where it lives" value={garden.spot} options={SPOTS} onPick={(spot) => setBed({ ...garden, spot })} />
            <div className="flex flex-auto gap-2 short:gap-1.5">
              <Button className="flex-1 whitespace-nowrap" tone="plain" disabled={garden.water >= 100} onClick={() => setBed(addWater(garden))}>Add water</Button>
              <Button className="flex-1 whitespace-nowrap" onClick={step}>Next day</Button>
            </div>
          </div>
        )}
      </Split>
    </Screen>
  );
}
