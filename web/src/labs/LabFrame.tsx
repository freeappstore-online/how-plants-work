import { type ReactNode, useEffect, useState } from 'react';
import { TopBar, TopButton } from '../topbar';
import { Ask, Button, Fit, ICONS, type Question, ReadAloud, Say, Screen, Split, type Tone } from '../ui';
import type { LabProps } from './types';

/** The frame every game shares: play, then what it means, then one question. Each is a screen of its own. */
export function LabFrame({ title, mission, ratio, scene, said, tone, won, facts, question, action, children, done, onDone, onNext, onLeave, nextName }: LabProps & {
  title: string;
  mission: string;
  /** Width over height of the drawing. */
  ratio: number;
  scene: ReactNode;
  /** What just happened. Null shows the mission. */
  said: string | null;
  tone?: Tone;
  /** True while the mission is met. */
  won: boolean;
  facts: string[];
  question: Question;
  /** A next step offered over the scene. */
  action?: { label: string; onClick: () => void } | null;
  children?: ReactNode;
}) {
  const [page, setPage] = useState<'play' | 'facts' | 'ask'>('play');
  const [known, setKnown] = useState(done);
  const [remind, setRemind] = useState(false);
  const [justDone, setJustDone] = useState(false);
  useEffect(() => {
    if (won) setKnown(true);
  }, [won]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: news takes the place of the reminder.
  useEffect(() => setRemind(false), [said]);

  const heading = <h1 tabIndex={-1} data-fas-page-heading="" className="sr-only">{title}</h1>;
  if (page === 'facts')
    return (
      <Screen narrow>
        <TopBar title="What you learned" back={{ label: 'Back to the game', onClick: () => setPage('play') }}>
          <ReadAloud text={facts.join(' ')} label="Read what you learned" />
        </TopBar>
        {heading}
        <h2 className="m-0 hidden text-2xl font-bold lg:block">What you learned</h2>
        <ul className="m-0 flex flex-1 list-none flex-col justify-center gap-2 p-0 landscape:grid landscape:grid-cols-2 landscape:content-center short:gap-1">
          {facts.map((fact) => <li key={fact} className="flex items-center rounded-xl bg-accent-soft px-3 py-1.5 text-base leading-snug sm:px-4 sm:py-3 short:py-0.5 short:text-[0.95rem] short:leading-tight">{fact}</li>)}
        </ul>
        <Button onClick={() => setPage('ask')}>{done || justDone ? 'Try the question again' : 'Answer a question to win a petal'}</Button>
      </Screen>
    );
  if (page === 'ask')
    return (
      <Screen narrow>
        <TopBar title={justDone ? 'You won a petal!' : title} back={{ label: 'Back to what you learned', onClick: () => setPage('facts') }} />
        {heading}
        <Ask
          question={question}
          onRight={() => {
            setJustDone(true);
            onDone();
          }}
          next={<Button onClick={onNext}>{nextName}</Button>}
        />
      </Screen>
    );
  return (
    <Screen>
      <TopBar title={title} back={{ label: 'Back to the plant', onClick: onLeave }}>
        {known ? <TopButton label="What you learned" icon={ICONS.bulb} lit onClick={() => setPage('facts')} /> : <TopButton label="What do I do?" icon={ICONS.quiz} onClick={() => setRemind(true)} />}
      </TopBar>
      <h1 tabIndex={-1} data-fas-page-heading="" className="sr-only m-0 text-2xl font-bold outline-none lg:not-sr-only">{title}</h1>
      <Split
        picture={
          <Fit ratio={ratio}>
            {scene}
            {won || action ? (
              <div className="pointer-events-none absolute inset-x-1 bottom-1.5 z-10 flex justify-center">
                {won ? (
                  <Button className="pointer-events-auto shadow-lg" onClick={() => setPage('facts')}>Find out why</Button>
                ) : action ? (
                  <Button className="pointer-events-auto shadow-lg" onClick={action.onClick}>{action.label}</Button>
                ) : null}
              </div>
            ) : null}
          </Fit>
        }
      >
        <Say text={remind || said === null ? mission : said} tone={remind || said === null ? 'plain' : tone} />
        {children}
      </Split>
    </Screen>
  );
}
