import { PageHeader } from '@freeappstore/sdk/ui';
import { Bloom, Cloud, Leaf, Soil, Sun } from '../art/parts';
import { LABS } from '../data/labs';
import { useClock } from '../lib/motion';
import { useProgress } from '../lib/progress';
import { TopBar } from '../topbar';
import { Button, Fit, Icon, ICONS, Screen, Split } from '../ui';

function BigPlant({ finished }: { finished: number }) {
  const sway = Math.sin(useClock() * 0.9) * 1.4;
  return (
    <svg viewBox="0 0 360 440" className="block size-full" aria-hidden="true">
      <rect width="360" height="340" className="fill-air" />
      <Sun x={58} y={62} r={32} />
      <Cloud x={262} y={44} />
      <path d="M0 312Q70 276 160 306T360 262V340H0Z" className="fill-leaf-soft" />
      <path d="M236 300Q290 236 360 246V340H200Z" className="fill-sand" />
      <g transform="translate(306 296)">
        <rect x="-13" y="-52" width="26" height="60" rx="13" className="fill-leaf" />
        <path d="M-13-18h-10v-16M13-26h11v-14" className="fill-none stroke-leaf" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-5-42V2M5-42V2" className="stroke-leaf-deep" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
      </g>
      <Soil top={330} height={440} />
      <path d="M180 332Q176 372 190 432M180 340Q150 372 118 386M182 344Q220 366 262 372M186 384Q214 396 236 424M178 376Q156 398 146 424" className="fill-none stroke-root" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="62" cy="372" rx="20" ry="13" transform="rotate(-20 62 372)" className="fill-seed stroke-seed-deep" strokeWidth="2" />
      <g transform={`rotate(${sway} 180 334)`}>
        <path d="M180 338Q172 230 180 112" className="fill-none stroke-leaf-deep" strokeWidth="11" strokeLinecap="round" />
        <Leaf x={177} y={272} size={118} angle={-158} />
        <Leaf x={177} y={284} size={104} angle={-24} />
        <Leaf x={176} y={206} size={78} angle={-150} />
        <Leaf x={177} y={196} size={74} angle={-28} />
        <Bloom x={180} y={106} r={66} petals={LABS.length} colored={finished} />
      </g>
      <g transform="translate(296 92)">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d="M0 0V-34" transform={`rotate(${-64 + i * 16})`} className="stroke-glass" strokeWidth="2.4" strokeLinecap="round" />)}
        <path d="M0 0V26" className="stroke-seed-deep" strokeWidth="2.4" /><ellipse cy="32" rx="4" ry="9" className="fill-seed-deep" />
      </g>
    </svg>
  );
}

export function Learn({ go }: { go: (href: string) => void }) {
  const { value } = useProgress();
  const finished = LABS.filter((lab) => value.labs.includes(lab.id)).length;
  const next = LABS.find((lab) => !value.labs.includes(lab.id));
  const progress = finished === 0 ? 'Tap a part of the plant' : next ? `${finished} of ${LABS.length} petals won` : 'You won every petal!';

  return (
    <Screen>
      <PageHeader title="How plants work" />
      <TopBar title={progress} />
      <Split
        picture={
          <Fit ratio={360 / 440}>
            <BigPlant finished={finished} />
            {LABS.map((lab, i) => {
              const done = value.labs.includes(lab.id);
              return (
                <button
                  key={lab.id}
                  type="button"
                  aria-label={`${i + 1}. ${lab.name}${done ? ', finished' : ''}`}
                  onClick={() => go(`/lab/${lab.id}`)}
                  className="group absolute flex h-11 w-max min-w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center border-0 bg-transparent p-0"
                  // Placed over its part of the picture.
                  style={{ left: `${(lab.spot.x / 360) * 100}%`, top: `${(lab.spot.y / 440) * 100}%` }}
                >
                  <span className={`flex h-9 min-w-9 items-center justify-center gap-1 rounded-full border-[3px] whitespace-nowrap text-[0.95rem] leading-none font-extrabold shadow-sm group-active:scale-95 @min-[250px]:px-2 ${done ? 'border-paper bg-accent text-paper' : 'border-accent bg-paper text-ink'}`}>
                    {done ? <Icon d={ICONS.check} className="size-4 shrink-0" /> : <span>{i + 1}</span>}
                    <span className="hidden @min-[250px]:inline">{lab.part}</span>
                  </span>
                </button>
              );
            })}
          </Fit>
        }
      >
        <p className="m-0 hidden text-lg font-bold lg:block">{progress}</p>
        {/* A phone held upright has the names on the plant itself. */}
        <ol className="m-0 hidden list-none grid-cols-2 gap-1.5 p-0 landscape:grid lg:gap-2">
          {LABS.map((lab, i) => {
            const done = value.labs.includes(lab.id);
            return (
              <li key={lab.id}>
                <button type="button" onClick={() => go(`/lab/${lab.id}`)} className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl border-2 border-line bg-paper px-2 py-0.5 text-left text-ink hover:border-accent active:bg-panel lg:px-3 lg:py-2">
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-full font-extrabold ${done ? 'bg-accent text-paper' : 'bg-accent-soft text-ink'}`}>{done ? <Icon d={ICONS.check} className="size-5" /> : i + 1}</span>
                  <span className="min-w-0">
                    <span className="block text-base leading-tight font-bold">{lab.name}{done ? <span className="sr-only"> (finished)</span> : null}</span>
                    <span className="hidden text-base leading-snug text-muted lg:block">{lab.about}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="grid gap-2 landscape:hidden">
          {next ? <Button className="min-h-12 text-lg" onClick={() => go(`/lab/${next.id}`)}>{finished ? 'Next' : 'Start'}: {next.name}</Button> : <Button className="min-h-12" onClick={() => go('/garden')}>Now grow a plant</Button>}
        </div>
      </Split>
    </Screen>
  );
}
