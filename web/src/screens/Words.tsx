import { PageHeader } from '@freeappstore/sdk/ui';
import { useState } from 'react';
import { WORDS } from '../data/words';
import { TopBar } from '../topbar';
import { ReadAloud, Screen } from '../ui';

export function Words() {
  const [at, setAt] = useState(0);
  const word = WORDS[at]!;
  return (
    <Screen>
      <PageHeader title="Plant words" />
      <TopBar title="Plant words" />
      <div className="flex flex-1 flex-col gap-3 landscape:flex-row landscape:items-center lg:flex-none">
        <div className="flex min-h-28 flex-1 items-center gap-2 rounded-2xl bg-accent-soft py-2 pr-2 pl-4 short:py-1 landscape:max-w-[37%] landscape:self-stretch">
          <div role="status" className="min-w-0 flex-1">
            <h2 className="m-0 text-2xl leading-tight font-bold short:text-xl">{word.word}</h2>
            {word.say ? <p className="m-0 text-base text-muted short:text-sm">Say it: {word.say}</p> : null}
            <p className="m-0 mt-1 text-base leading-snug sm:text-lg short:mt-1 short:text-[0.95rem] short:leading-tight">{word.means}</p>
          </div>
          <ReadAloud text={`${word.word}. ${word.means}`} label={`Read ${word.word}`} />
        </div>
        <div role="group" aria-label="Pick a word" className="grid grid-cols-3 gap-1.5 landscape:flex-1 landscape:grid-cols-4 lg:grid-cols-3">
          {WORDS.map((w, i) => (
            <button key={w.word} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={`min-h-11 min-w-0 cursor-pointer rounded-xl border-2 px-0.5 text-[0.82rem] leading-tight font-semibold text-ink select-none sm:text-[0.95rem] short:text-[0.78rem] ${i === at ? 'border-accent bg-accent-soft' : 'border-line bg-paper hover:border-line-strong active:bg-panel'}`}>{w.word}</button>
          ))}
        </div>
      </div>
    </Screen>
  );
}
