import { PageHeader } from '@freeappstore/sdk/ui';
import { GardenPlant } from '../art/GardenPlant';
import { Cloud, Pot, Sun } from '../art/parts';
import { addWater, type GardenState, nextDay, plant, SPECIES, speciesOf, type Spot, stageOf } from '../lib/garden';
import { useEased } from '../lib/motion';
import { addTo, updateProgress, useProgress } from '../lib/progress';
import { Button, Pick, ReadAloud, Report } from '../ui';

const SPOTS: { id: Spot; name: string }[] = [{ id: 'sunny', name: 'Full sun' }, { id: 'bright', name: 'Some sun' }, { id: 'shady', name: 'Shade' }];
const setGarden = (garden: GardenState | null) => updateProgress((p) => ({ ...p, garden }));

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
    <svg viewBox="0 0 360 310" className="block h-auto w-full" role="img" aria-label={`${speciesOf(garden.species).name}, day ${garden.day}. Soil is ${waterWord(garden.water)}.`}>
      <rect width="360" height="310" className={shade ? 'fill-air-low' : 'fill-air'} />
      {garden.spot === 'sunny' ? <Sun x={62} y={56} r={26} /> : null}
      {garden.spot === 'bright' ? <><Sun x={62} y={56} r={22} /><Cloud x={84} y={68} s={0.9} /></> : null}
      {shade ? <path d="M0 0H360V44Q322 74 284 46T200 52T118 44T44 54T0 48Z" className="fill-leaf-deep" /> : null}
      <path d="M0 262H360V310H0Z" className="fill-clay-deep" opacity="0.5" />
      <g transform="translate(180 208)">
        <GardenPlant kind={garden.species} grown={Math.min(stage === 'finished' ? 1 : 0.995, grown)} droop={droop} pale={stage === 'gone' || (shade && !speciesOf(garden.species).spots.includes('shady'))} />
      </g>
      <Pot x={180} y={210} w={104} h={74} />
      <ellipse cx="180" cy="208" rx="52" ry="7" className={garden.water > 35 ? 'fill-soil-deep' : 'fill-soil-soft'} />
      {garden.growth === 0 ? <ellipse cx="180" cy="205" rx="9" ry="5" className="fill-seed stroke-seed-deep" strokeWidth="2" /> : null}
    </svg>
  );
}

export function Garden() {
  const { value } = useProgress();
  const garden = value.garden;
  const start = (id: (typeof SPECIES)[number]['id']) => setGarden(plant(id));

  if (!garden) {
    return (
      <div className="mx-auto w-full max-w-4xl px-3 py-3 sm:px-6 lg:py-6">
        <PageHeader title="Garden" />
        <p className="m-0 mb-4 text-lg font-bold">Pick a plant to grow. Each one likes different things, so watch it closely.</p>
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 min-[700px]:grid-cols-4">
          {SPECIES.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => start(s.id)} className="flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-line bg-paper p-0 text-left text-ink hover:border-accent">
                <svg viewBox="-80 -172 160 190" className="block h-auto w-full bg-air" aria-hidden="true"><GardenPlant kind={s.id} grown={1} droop={0} pale={false} /><rect x="-80" y="0" width="160" height="18" className="fill-soil" /></svg>
                <span className="p-3">
                  <span className="block text-lg font-bold">{s.name}</span>
                  <span className="block text-base leading-snug text-muted">{s.likes}</span>
                  {value.seeds.includes(s.id) ? <span className="mt-1 block text-base font-bold text-success">Grown!</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const kind = speciesOf(garden.species);
  const stage = stageOf(garden);
  const over = stage === 'finished' || stage === 'gone';
  const step = () => {
    const next = nextDay(garden);
    setGarden(next);
    if (stageOf(next) === 'finished') addTo('seeds', garden.species);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-3 sm:px-6 lg:py-6">
      <PageHeader title="Garden" />
      <div className="grid gap-4 min-[560px]:grid-cols-2 min-[560px]:gap-5">
        <div className="min-[560px]:sticky min-[560px]:top-[61px] min-[560px]:self-start">
          <div className="overflow-hidden rounded-2xl border-2 border-line"><Scene garden={garden} /></div>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="m-0 text-2xl font-bold">{kind.name}, day {garden.day}</h2>
              <p className="m-0 text-base text-muted">Likes: {kind.likes.toLowerCase()}</p>
            </div>
            <ReadAloud text={garden.note} label="Read what happened" />
          </div>
          <dl className="m-0 flex flex-col gap-2">
            {[
              { name: 'Water', value: garden.water, word: waterWord(garden.water), bar: 'fill-water' },
              { name: 'Health', value: garden.health, word: garden.health >= 70 ? 'strong' : garden.health >= 35 ? 'struggling' : garden.health > 0 ? 'very weak' : 'gone', bar: 'fill-leaf' },
              { name: 'Growth', value: garden.growth, word: `${Math.round(garden.growth)} of 100`, bar: 'fill-petal' },
            ].map((m) => (
              <div key={m.name} className="grid grid-cols-[4.5rem_1fr_6rem] items-center gap-2 text-base">
                <dt className="font-bold">{m.name}</dt>
                <dd aria-hidden="true" className="m-0"><svg viewBox="0 0 100 8" preserveAspectRatio="none" className="block h-3 w-full rounded-full"><rect width="100" height="8" className="fill-line" /><rect width={m.value} height="8" className={m.bar} /></svg></dd>
                <dd className="m-0 text-muted">{m.word}</dd>
              </div>
            ))}
          </dl>
          <Report tone={stage === 'finished' ? 'good' : stage === 'gone' || garden.health < 50 ? 'oops' : 'plain'}>{garden.note}</Report>
          {over ? (
            <>
              {stage === 'finished' ? <p className="m-0 text-base leading-snug"><strong>Did you know?</strong> {kind.fact}</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setGarden(null)}>Choose another plant</Button>
                <Button tone="plain" onClick={() => start(garden.species)}>Grow this one again</Button>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Button tone="plain" disabled={garden.water >= 100} onClick={() => setGarden(addWater(garden))}>Add water</Button>
                <Button onClick={step}>Next day</Button>
              </div>
              <Pick label="Where it lives" value={garden.spot} options={SPOTS} onPick={(spot) => setGarden({ ...garden, spot })} />
              <div><Button tone="plain" onClick={() => setGarden(null)}>Choose another plant</Button></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
