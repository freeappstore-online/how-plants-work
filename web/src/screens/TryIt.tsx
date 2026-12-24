import { PageHeader } from '@freeappstore/sdk/ui';
import { EXPERIMENTS } from '../data/experiments';
import { addTo, removeFrom, useProgress } from '../lib/progress';
import { Icon, ICONS, ReadAloud } from '../ui';

export function TryIt() {
  const { value } = useProgress();
  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-3 sm:px-6 lg:py-6">
      <PageHeader title="Try it at home" />
      <p className="m-0 mb-4 text-lg font-bold">Real experiments with real plants. Show a grown-up first, and do them together.</p>
      <div className="flex flex-col gap-3">
        {EXPERIMENTS.map((x) => {
          const done = value.tried.includes(x.id);
          return (
            <details key={x.id} className="rounded-2xl border-2 border-line bg-paper">
              <summary className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${done ? 'bg-accent text-paper' : 'bg-accent-soft text-accent'}`}><Icon d={done ? ICONS.check : ICONS.tryIt} className="size-5" /></span>
                <span><span className="block text-lg font-bold">{x.name}</span><span className="block text-base text-muted">{x.time}</span></span>
                <Icon d={ICONS.open} className="ml-auto size-5 shrink-0 text-muted" />
              </summary>
              <div className="flex flex-col gap-3 px-4 pb-4 text-base leading-snug">
                {x.care ? <p className="m-0 rounded-xl bg-warning-soft px-4 py-3"><strong>Stay safe:</strong> {x.care}</p> : null}
                <div className="flex items-start justify-between gap-3">
                  <h2 className="m-0 text-lg font-bold">You need</h2>
                  <ReadAloud text={`${x.name}. Stay safe. ${x.care ?? ''} You need: ${x.need.join(', ')}. ${x.steps.join(' ')} ${x.look}`} label={`Read ${x.name}`} />
                </div>
                <ul className="m-0 list-disc pl-5">{x.need.map((n) => <li key={n}>{n}</li>)}</ul>
                <h2 className="m-0 text-lg font-bold">What to do</h2>
                <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-6">{x.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                <h2 className="m-0 text-lg font-bold">Look closely</h2>
                <p className="m-0">{x.look}</p>
                <details className="rounded-xl bg-accent-soft px-4">
                  <summary className="flex min-h-12 cursor-pointer items-center font-bold">What is going on?<Icon d={ICONS.open} className="ml-auto size-5 shrink-0 text-muted" /></summary>
                  <p className="m-0 pb-3">{x.why}</p>
                </details>
                <label className="flex min-h-12 cursor-pointer items-center gap-3 font-bold">
                  <input type="checkbox" checked={done} onChange={() => (done ? removeFrom('tried', x.id) : addTo('tried', x.id))} className="size-6 accent-accent" />
                  We did this one
                </label>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
