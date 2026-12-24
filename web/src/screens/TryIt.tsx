import { PageHeader } from '@freeappstore/sdk/ui';
import { type ReactNode, useState } from 'react';
import { EXPERIMENTS, type Experiment } from '../data/experiments';
import { addTo, removeFrom, useProgress } from '../lib/progress';
import { TopBar } from '../topbar';
import { Button, Icon, ICONS, ReadAloud, Screen } from '../ui';

const PAGES = ['Get ready', 'Do it', 'Find out'] as const;
const Heading = ({ children }: { children: ReactNode }) => <h2 className="m-0 mb-1 text-lg leading-tight font-bold short:text-base short:leading-tight">{children}</h2>;

function Steps({ x, leave }: { x: Experiment; leave: () => void }) {
  const { value } = useProgress();
  const [page, setPage] = useState(0);
  const done = value.tried.includes(x.id);
  const aloud = [`Stay safe. ${x.care ?? ''} You need: ${x.need.join(', ')}.`, x.steps.join(' '), `${x.look} ${x.why}`][page]!;
  return (
    <Screen narrow>
      <h1 tabIndex={-1} data-fas-page-heading="" className="sr-only m-0 text-2xl font-bold outline-none lg:not-sr-only">{x.name}</h1>
      <TopBar title={x.name} back={{ label: 'All experiments', onClick: leave }}><ReadAloud text={aloud} label="Read this page" /></TopBar>
      <div role="group" aria-label={`Page ${page + 1} of 3`} className="grid grid-cols-3 gap-1.5">
        {PAGES.map((name, i) => <button key={name} type="button" aria-pressed={i === page} onClick={() => setPage(i)} className={`min-h-11 cursor-pointer border-0 border-b-4 bg-transparent px-1 text-base font-bold ${i === page ? 'border-accent text-ink' : 'border-line text-muted'}`}>{name}</button>)}
      </div>
      <div className="flex flex-1 flex-col justify-center gap-3 text-base leading-snug landscape:flex-row landscape:items-center landscape:justify-start landscape:gap-5 short:text-[0.95rem] short:leading-tight lg:flex-none lg:py-4">
        {page === 0 ? (
          <>
            {x.care ? <p className="m-0 rounded-xl bg-warning-soft px-3 py-2 landscape:flex-1"><strong>Stay safe:</strong> {x.care}</p> : null}
            <div className="landscape:flex-1"><Heading>You need</Heading><ul className="m-0 flex list-disc flex-col gap-1 pl-5">{x.need.map((n) => <li key={n}>{n}</li>)}</ul></div>
          </>
        ) : page === 1 ? (
          <ol className="m-0 grid w-full list-decimal gap-2.5 pl-6 landscape:grid-cols-2 landscape:gap-x-9">{x.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        ) : (
          <>
            <div className="landscape:flex-1"><Heading>Look closely</Heading><p className="m-0">{x.look}</p></div>
            <div className="rounded-xl bg-accent-soft px-3 py-2 landscape:flex-1"><Heading>What is going on?</Heading><p className="m-0">{x.why}</p></div>
          </>
        )}
      </div>
      {page < 2 ? (
        <Button onClick={() => setPage(page + 1)}>{page === 0 ? 'We are ready' : 'What did we find?'}</Button>
      ) : (
        <Button tone={done ? 'plain' : 'main'} aria-pressed={done} onClick={() => (done ? removeFrom('tried', x.id) : addTo('tried', x.id))}>
          {done ? <><Icon d={ICONS.check} className="size-5 text-success" /> We did this one</> : 'We did it!'}
        </Button>
      )}
    </Screen>
  );
}

export function TryIt({ id, go }: { id?: string; go: (href: string) => void }) {
  const { value } = useProgress();
  const chosen = EXPERIMENTS.find((x) => x.id === id);
  if (chosen) return <Steps key={chosen.id} x={chosen} leave={() => go('/try')} />;
  return (
    <Screen narrow>
      <PageHeader title="Try it at home" />
      <TopBar title="Try it at home" />
      <p className="m-0 text-base leading-snug font-bold short:text-[0.95rem]">Real experiments. Show a grown-up first, and do them together.</p>
      <ul className="m-0 flex flex-1 list-none flex-col justify-center gap-2 p-0 landscape:grid landscape:grid-cols-2 landscape:content-center short:gap-1.5 lg:flex-none">
        {EXPERIMENTS.map((x) => {
          const done = value.tried.includes(x.id);
          return (
            <li key={x.id}>
              <button type="button" onClick={() => go(`/try/${x.id}`)} className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-1 text-left text-ink hover:border-accent active:bg-panel short:min-h-12 short:py-0">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${done ? 'bg-accent text-paper' : 'bg-accent-soft text-accent'}`}><Icon d={done ? ICONS.check : ICONS.tryIt} className="size-5" /></span>
                <span className="min-w-0"><span className="block text-lg leading-tight font-bold">{x.name}{done ? <span className="sr-only"> (done)</span> : null}</span><span className="block text-[0.95rem] leading-tight text-muted">{x.time}</span></span>
              </button>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
