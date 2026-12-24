import { type ButtonHTMLAttributes, type ReactNode, useEffect, useRef, useState } from 'react';
import { prefersCalm } from './lib/motion';
import { useSpeech } from './lib/speech';

export function Icon({ d, className = 'size-6' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
export const ICONS = {
  learn: 'M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7M12 15c0-4 3-6 8-6 0 5-3 6-8 6',
  garden: 'M6 13h12l-1.5 8h-9zM12 13V6M12 8c0-3 2-5 5-5 0 3-2 5-5 5M12 10c0-2-2-4-5-4 0 3 2 4 5 4',
  quiz: 'M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 2.2M12 17.5v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',
  tryIt: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  back: 'M15 5l-7 7 7 7',
  open: 'M6 9l6 6 6-6',
  speak: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  stop: 'M7 7h10v10H7z',
  check: 'M5 13l4 4L19 7',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'main' | 'plain' };
export function Button({ tone = 'main', className = '', ...props }: ButtonProps) {
  const look =
    tone === 'main'
      ? 'bg-accent text-paper hover:bg-accent-hover border-transparent'
      : 'bg-paper text-ink border-line-strong hover:bg-panel';
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-5 py-2 text-base font-bold disabled:cursor-not-allowed disabled:opacity-50 ${look} ${className}`}
      {...props}
    />
  );
}

/** A row of choices where exactly one is on. */
export function Pick<T extends string>({ label, value, options, onPick, pairs }: {
  label: string;
  value: T | null;
  options: { id: T; name: string }[];
  onPick: (id: T) => void;
  /** Two to a row, for longer names. */
  pairs?: boolean;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1.5 p-0 text-sm font-bold text-muted">{label}</legend>
      <div className={pairs ? 'grid grid-cols-2 gap-2' : 'flex flex-wrap gap-2'}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onPick(o.id)}
            className={`min-h-11 flex-1 cursor-pointer rounded-xl border-2 px-3 py-1.5 text-base font-semibold ${
              value === o.id ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-paper text-ink hover:border-line-strong'
            }`}
          >
            {o.name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ReadAloud({ text, label = 'Read to me' }: { text: string; label?: string }) {
  const { canSpeak, speaking, toggle } = useSpeech(text);
  if (!canSpeak) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={speaking ? 'Stop reading' : label}
      className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-line bg-paper text-accent hover:border-line-strong"
    >
      <Icon d={speaking ? ICONS.stop : ICONS.speak} className="size-5" />
    </button>
  );
}

/** What just happened, announced to screen readers as it changes. */
export function Report({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'good' | 'oops' }) {
  const look = tone === 'good' ? 'bg-success-soft' : tone === 'oops' ? 'bg-warning-soft' : 'bg-panel';
  return (
    <p role="status" className={`m-0 min-h-14 rounded-xl px-4 py-3 text-base leading-snug ${look}`}>
      {children}
    </p>
  );
}

export interface Question {
  id: string;
  ask: string;
  /** The first option is the right one; the screen shuffles them. */
  options: string[];
  why: string;
}

/** A stable shuffle, so a question keeps its order while it is on screen. */
export function shuffled<T>(items: T[], seed: string): T[] {
  let n = 7;
  for (const c of seed) n = (n * 31 + c.charCodeAt(0)) % 2147483647;
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    n = (n * 48271) % 2147483647;
    const j = n % (i + 1);
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

/** Try until it is right. `onRight` gets whether the first try was right. */
export function Ask({ question, seed = '', onRight }: { question: Question; seed?: string; onRight: (firstTry: boolean) => void }) {
  const [tried, setTried] = useState<string[]>([]);
  const answer = question.options[0]!;
  const solved = tried.includes(answer);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <h2 className="m-0 text-xl leading-snug font-bold">{question.ask}</h2>
        <ReadAloud text={`${question.ask} ${shuffled(question.options, question.id + seed).join('. Or, ')}.`} label="Read the question" />
      </div>
      <div className="flex flex-col gap-2">
        {shuffled(question.options, question.id + seed).map((option) => {
          const wrong = tried.includes(option) && option !== answer;
          const right = solved && option === answer;
          return (
            <button
              key={option}
              type="button"
              disabled={wrong || (solved && !right)}
              onClick={() => {
                if (solved) return;
                setTried([...tried, option]);
                if (option === answer) onRight(tried.length === 0);
              }}
              className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border-2 px-4 py-2 text-left text-base font-semibold text-ink ${
                right ? 'border-success bg-success-soft' : wrong ? 'border-line bg-panel text-muted line-through' : 'cursor-pointer border-line bg-paper hover:border-accent disabled:cursor-default disabled:opacity-60'
              }`}
            >
              <span>{option}</span>
              {right ? <Icon d={ICONS.check} className="size-5 shrink-0 text-success" /> : null}
            </button>
          );
        })}
      </div>
      {tried.length > 0 ? (
        <Report tone={solved ? 'good' : 'oops'}>{solved ? `Yes! ${question.why}` : 'Not that one. Have another go.'}</Report>
      ) : null}
    </div>
  );
}

/** The frame every lab shares: a scene, a mission, controls, then what it means. */
export function LabFrame({ title, mission, scene, pinned = true, children, found, facts, question, done, onDone, onNext, nextName }: {
  title: string;
  mission: string;
  scene: ReactNode;
  /** Keep the scene in view on a tall phone while the controls below it scroll. */
  pinned?: boolean;
  children: ReactNode;
  /** True once the mission is met. */
  found: boolean;
  facts: string[];
  question: Question;
  done: boolean;
  onDone: () => void;
  onNext: () => void;
  nextName: string;
}) {
  const [seen, setSeen] = useState(done || found);
  const [justDone, setJustDone] = useState(false);
  const panel = useRef<HTMLHeadingElement>(null);
  const fresh = found && !done && !justDone;
  useEffect(() => {
    if (found) setSeen(true);
  }, [found]);

  return (
    <article className={`mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 pb-3 min-[560px]:grid ${pinned ? 'min-[560px]:grid-cols-[minmax(0,min(50%,calc((100dvh-8rem)*1.09)))_minmax(0,1fr)]' : 'min-[560px]:grid-cols-[3fr_2fr] min-[760px]:grid-cols-2'} min-[560px]:grid-rows-[auto_1fr] min-[560px]:gap-5 min-[560px]:pt-3 sm:px-6 lg:py-6`}>
      {/* On a phone the scene stays put only while its own controls are on screen. */}
      <div className="flex min-w-0 flex-col gap-3 min-[560px]:contents">
        <div className={`${pinned ? 'max-[559px]:[@media(min-height:740px)]:sticky' : ''} top-[49px] z-10 min-w-0 bg-paper pt-3 pb-1 min-[560px]:sticky min-[560px]:top-[61px] min-[560px]:row-span-2 min-[560px]:self-start min-[560px]:p-0`}>
          <div className="overflow-hidden rounded-2xl border-2 border-line">{scene}</div>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h1 tabIndex={-1} data-fas-page-heading="" className="m-0 text-2xl leading-tight font-bold outline-none lg:text-3xl">{title}</h1>
              <p className="m-0 mt-1 text-base leading-snug">{mission}</p>
            </div>
            <ReadAloud text={`${title}. ${mission}`} label="Read the mission" />
          </header>
          {children}
          {fresh ? (
            <Button
              onClick={() => {
                panel.current?.focus({ preventScroll: true });
                panel.current?.scrollIntoView({ block: 'start', behavior: prefersCalm() ? 'auto' : 'smooth' });
              }}
            >
              See what you found out <Icon d={ICONS.open} className="size-5" />
            </Button>
          ) : null}
        </div>
      </div>
      {seen ? (
        <section aria-label="What you found out" className="flex min-w-0 flex-col gap-4 rounded-2xl bg-accent-soft p-4 min-[560px]:col-start-2 min-[560px]:self-start">
          <div className="flex items-center justify-between gap-3">
            <h2 ref={panel} tabIndex={-1} className="m-0 scroll-mt-20 text-xl font-bold outline-none">What you found out</h2>
            <ReadAloud text={facts.join(' ')} label="Read what you found out" />
          </div>
          <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-base leading-snug">
            {facts.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
          <div className="rounded-xl bg-paper p-4">
            <Ask question={question} onRight={() => { setJustDone(true); onDone(); }} />
          </div>
          {done || justDone ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="m-0 flex-1 text-base font-bold">{justDone ? 'You coloured in a petal!' : 'You already have this petal.'}</p>
              <Button onClick={onNext}>{nextName}</Button>
            </div>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}
