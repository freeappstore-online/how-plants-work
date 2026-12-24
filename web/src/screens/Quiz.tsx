import { PageHeader } from '@freeappstore/sdk/ui';
import { useState } from 'react';
import { Bloom } from '../art/parts';
import { nextRound, ROUND } from '../data/quiz';
import { updateProgress, useProgress } from '../lib/progress';
import { Ask, Button } from '../ui';

export function Quiz({ go }: { go: (href: string) => void }) {
  const { value } = useProgress();
  const [round, setRound] = useState(() => Math.floor(Math.random() * 4));
  const [questions, setQuestions] = useState(() => nextRound(value.missed, round));
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const question = questions[at];

  const right = (firstTry: boolean) => {
    const id = question!.id;
    const total = score + (firstTry ? 1 : 0);
    setAnswered(true);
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
    setAnswered(false);
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-3 py-3 sm:px-6 lg:py-6">
      <PageHeader title="Quiz" />
      {question ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <p className="m-0 text-base font-bold text-muted">Question {at + 1} of {ROUND}</p>
            {value.bestQuiz ? <p className="m-0 text-base text-muted">Best score: {value.bestQuiz}</p> : null}
          </div>
          <Ask key={`${round}-${question.id}`} question={question} seed={String(round)} onRight={right} />
          {answered ? <div><Button onClick={() => { setAt(at + 1); setAnswered(false); }}>{at === ROUND - 1 ? 'See my score' : 'Next question'}</Button></div> : null}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 text-center">
          <svg viewBox="0 0 200 200" className="size-52" aria-hidden="true"><Bloom x={100} y={100} r={90} petals={ROUND} colored={score} /></svg>
          <h2 className="m-0 text-2xl font-bold">{score} out of {ROUND} on the first try</h2>
          <p className="m-0 text-lg">{score === ROUND ? 'Perfect! You really know your plants.' : score >= 4 ? 'Great work! The ones you missed will come back next time.' : 'Every wrong answer is something new to learn. Those questions will come back for another go.'}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={again}>Play another round</Button>
            <Button tone="plain" onClick={() => go('/')}>Back to the plant</Button>
          </div>
        </div>
      )}
    </div>
  );
}
