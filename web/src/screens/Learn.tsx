import { ConfirmDialog, PageHeader } from '@freeappstore/sdk/ui';
import { useState } from 'react';
import { Bloom, Cloud, Leaf, Soil, Sun } from '../art/parts';
import { LABS } from '../data/labs';
import { WORDS } from '../data/words';
import { useClock } from '../lib/motion';
import { resetProgress, useProgress } from '../lib/progress';
import { Button, Icon, ICONS, ReadAloud } from '../ui';

function BigPlant({ finished }: { finished: number }) {
  const sway = Math.sin(useClock() * 0.9) * 1.4;
  return (
    <svg viewBox="0 0 360 440" className="block h-auto w-full" aria-hidden="true">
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
  const [asking, setAsking] = useState(false);
  const finished = LABS.filter((lab) => value.labs.includes(lab.id)).length;
  const next = LABS.find((lab) => !value.labs.includes(lab.id));
  const anything = value.labs.length + value.tried.length + value.seeds.length + value.bestQuiz > 0 || value.garden !== null;

  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-3 sm:px-6 lg:py-6">
      <PageHeader title="How plants work" />
      <div className="grid gap-5 min-[560px]:grid-cols-2 lg:gap-8">
        {/* Stays in view beside the list, unless the screen is too short to show all of it. */}
        <div className="min-[560px]:self-start min-[560px]:[@media(min-height:560px)]:sticky min-[560px]:top-[61px]">
          <div className="relative overflow-hidden rounded-2xl border-2 border-line">
            <BigPlant finished={finished} />
            {LABS.map((lab, i) => {
              const done = value.labs.includes(lab.id);
              return (
                <button
                  key={lab.id}
                  type="button"
                  aria-label={`${i + 1}. ${lab.name}${done ? ', finished' : ''}`}
                  onClick={() => go(`/lab/${lab.id}`)}
                  className={`absolute flex size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-3 text-lg font-extrabold shadow-sm ${done ? 'border-paper bg-accent text-paper' : 'border-accent bg-paper text-ink'}`}
                  // Placed over its part of the picture.
                  style={{ left: `${(lab.spot.x / 360) * 100}%`, top: `${(lab.spot.y / 440) * 100}%` }}
                >
                  {done ? <Icon d={ICONS.check} className="size-6" /> : i + 1}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-3">
            <p className="m-0 text-lg leading-snug font-bold">
              {finished === 0
                ? 'Tap a number on the plant to see how that part works. Each one you finish colours in a petal.'
                : next
                  ? `${finished} of ${LABS.length} petals coloured. Keep going!`
                  : 'All eight petals are coloured. You know how a plant works from seed to seed!'}
            </p>
            {next ? <div><Button onClick={() => go(`/lab/${next.id}`)}>{finished ? 'Next up' : 'Start'}: {next.name}</Button></div> : <div className="flex flex-wrap gap-2"><Button onClick={() => go('/garden')}>Grow a plant</Button><Button tone="plain" onClick={() => go('/quiz')}>Take the quiz</Button></div>}
          </div>
          <ol className="m-0 grid list-none gap-2 p-0">
            {LABS.map((lab, i) => {
              const done = value.labs.includes(lab.id);
              return (
                <li key={lab.id}>
                  <a
                    href={`/lab/${lab.id}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      go(`/lab/${lab.id}`);
                    }}
                    className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-line bg-paper px-3 py-2 text-ink no-underline hover:border-accent"
                  >
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-full font-extrabold ${done ? 'bg-accent text-paper' : 'bg-accent-soft text-ink'}`}>
                      {done ? <Icon d={ICONS.check} className="size-5" /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-base font-bold">{lab.name}{done ? <span className="sr-only"> (finished)</span> : null}</span>
                      <span className="block text-base leading-snug text-muted">{lab.about}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
          <details className="rounded-xl border-2 border-line px-4 py-1">
            <summary className="flex min-h-12 cursor-pointer items-center text-lg font-bold">Plant words<Icon d={ICONS.open} className="ml-auto size-5 shrink-0 text-muted" /></summary>
            <dl className="m-0 flex flex-col gap-3 pb-3">
              {WORDS.map((w) => (
                <div key={w.word} className="flex items-start justify-between gap-3">
                  <div>
                    <dt className="font-bold">{w.word}{w.say ? <span className="font-normal text-muted"> say {w.say}</span> : null}</dt>
                    <dd className="m-0 leading-snug">{w.means}</dd>
                  </div>
                  <ReadAloud text={`${w.word}. ${w.means}`} label={`Read ${w.word}`} />
                </div>
              ))}
            </dl>
          </details>
          {anything ? <div><Button tone="plain" onClick={() => setAsking(true)}>Start over</Button></div> : null}
          <p className="m-0 text-base text-muted">
            Free, with no adverts. More apps at{' '}
            <a href="https://freeappstore.online" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-accent">FreeAppStore</a>
          </p>
        </div>
      </div>
      <ConfirmDialog
        open={asking}
        title="Start over?"
        message="This clears your petals, garden, seeds, quiz score and experiments on this device. You cannot undo it."
        confirmLabel="Start over"
        variant="danger"
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          resetProgress();
          setAsking(false);
        }}
      />
    </div>
  );
}
