import { PageHeader } from '@freeappstore/sdk/ui';
import { useState } from 'react';
import { Bloom } from '../art/parts';
import { nextRound, ROUND } from '../data/quiz';
import { updateProgress, useProgress } from '../lib/progress';
import { TopBar } from '../topbar';
import { Ask, Button, Screen } from '../ui';

export function Quiz({ go }: { go: (href: string) => void }) {
  const { value } = useProgress();
  const [round, setRound] = useState(() => Math.floor(Math.random() * 4));
  const [questions, setQuestions] = useState(() => nextRound(value.missed, round));
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const question = questions[at];

  const right = (firstTry: boolean) => {
    const id = question!.id;
    const total = score + (firstTry ? 1 : 0);
    setScore(total);
    updateProgress((p) => ({
      ...p,
      missed: firstTry ? p.missed.filter((m) => m !== id) : p.missed.includes(id) ? p.missed : [...p.missed, id],
      bestQuiz: at === ROUND - 1 ? Math.max(p.bestQuiz, total) : p.bestQuiz,
    }));
  };
  const again = () => {
    setRound(round + 1);
    setQuestions(nextRound(value.missed, round + 1));
    setAt(0);
    setScore(0);
  };
  const where = question ? `Question ${at + 1} of ${ROUND}` : 'Your score';

  return (
    <Screen narrow>
      <PageHeader title="Quiz" />
      <TopBar title={where}>{value.bestQuiz ? <p className="m-0 shrink-0 text-base text-muted lg:hidden">Best: {value.bestQuiz}</p> : null}</TopBar>
      {question ? (
        <>
          <p className="m-0 hidden text-base font-bold text-muted lg:block">{where}{value.bestQuiz ? `, best score ${value.bestQuiz}` : ''}</p>
          <Ask key={`${round}-${question.id}`} question={question} seed={String(round)} onRight={right} next={<Button onClick={() => setAt(at + 1)}>{at === ROUND - 1 ? 'See my score' : 'Next question'}</Button>} />
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center landscape:flex-row landscape:gap-8 landscape:text-left">
          <svg viewBox="0 0 200 200" className="h-[min(11rem,24dvh)] w-auto shrink-0 lg:h-64 short:h-[min(11rem,50dvh)]" aria-hidden="true"><Bloom x={100} y={100} r={90} petals={ROUND} colored={score} /></svg>
          <div className="flex flex-col gap-3 short:gap-2">
            <h2 className="m-0 text-2xl leading-tight font-bold">{score} out of {ROUND} on the first try</h2>
            <p className="m-0 text-base leading-snug">{score === ROUND ? 'Perfect! You really know your plants.' : score >= 4 ? 'Great work! The ones you missed will come back next time.' : 'Every wrong answer is something new to learn. Those questions will come back for another go.'}</p>
            <div className="flex flex-wrap justify-center gap-2 landscape:justify-start">
              <Button onClick={again}>Play another round</Button>
              <Button tone="plain" onClick={() => go('/')}>Back to the plant</Button>
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}
