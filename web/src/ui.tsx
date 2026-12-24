import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useState } from 'react';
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
  words: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
  back: 'M15 5l-7 7 7 7',
  speak: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  stop: 'M7 7h10v10H7z',
  check: 'M5 13l4 4L19 7',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'main' | 'plain' };
export function Button({ tone = 'main', className = '', ...props }: ButtonProps) {
  const look =
    tone === 'main'
      ? 'bg-accent text-paper hover:bg-accent-hover active:bg-accent-hover border-transparent'
      : 'bg-paper text-ink border-line-strong hover:bg-panel active:bg-panel';
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-1 text-base leading-tight font-bold select-none disabled:cursor-not-allowed disabled:opacity-50 ${look} ${className}`}
      {...props}
    />
  );
}

/** A row of choices where exactly one is on. */
export function Pick<T extends string>({ label, showLabel, value, options, onPick }: {
  label: string;
  /** Show the label in front of the choices, when they do not explain themselves. */
  showLabel?: boolean;
  value: T | null;
  options: { id: T; name: string; done?: boolean }[];
  onPick: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-[1_0_auto] gap-1.5">
      {showLabel ? <span aria-hidden="true" className="flex w-14 shrink-0 items-center text-sm font-bold text-muted">{label}</span> : null}
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onPick(o.id)}
          className={`relative min-h-11 min-w-11 flex-auto cursor-pointer rounded-xl border-2 px-1.5 py-1 text-[0.95rem] leading-tight font-semibold text-ink select-none short:px-1 short:text-[0.9rem] ${
            value === o.id ? 'border-accent bg-accent-soft' : 'border-line bg-paper hover:border-line-strong active:bg-panel'
          }`}
        >
          {o.name}
          {o.done ? <span className="absolute -top-1 right-0 flex size-5 items-center justify-center rounded-full bg-accent text-paper"><Icon d={ICONS.check} className="size-3.5" /><span className="sr-only">built</span></span> : null}
        </button>
      ))}
    </div>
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
      className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-accent active:bg-line"
    >
      <Icon d={speaking ? ICONS.stop : ICONS.speak} />
    </button>
  );
}

export type Tone = 'plain' | 'good' | 'oops';
/** What to do, or what just happened. Announced to screen readers as it changes, and it can be read aloud. */
export function Say({ text, tone = 'plain', label = 'Read this to me' }: { text: string; tone?: Tone; label?: string }) {
  const look = tone === 'good' ? 'bg-success-soft' : tone === 'oops' ? 'bg-warning-soft' : 'bg-panel';
  return (
    // Room for three lines on a phone, so the scene keeps its size when the words change.
    <div className={`flex min-h-[4.9rem] items-center gap-1 rounded-xl py-1.5 pr-1 pl-3 short:min-h-12 short:py-1 ${look}`}>
      <p role="status" className="m-0 min-w-0 flex-1 text-base leading-snug short:text-[0.95rem] short:leading-tight">{text}</p>
      <ReadAloud text={text} label={label} />
    </div>
  );
}

/** Fills the space that the Shell leaves, so nothing needs scrolling. Bigger text can still make it taller. */
export function Screen({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto flex w-full flex-1 flex-col gap-2 px-3 py-2 sm:px-6 short:gap-1.5 short:py-1 lg:gap-4 lg:py-5 ${narrow ? 'max-w-3xl' : 'max-w-6xl'}`}>{children}</div>;
}

/** Picture above controls when upright, beside them when on its side. */
export function Split({ picture, children }: { picture: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-2 landscape:flex-row landscape:gap-4 lg:gap-6">
      <div className="flex flex-1 flex-col landscape:flex-[0_0_min(50%,calc((100dvh-6rem)*1.06))]">{picture}</div>
      <div className="flex flex-col gap-2 short:gap-1.5 landscape:min-w-0 landscape:flex-1 landscape:justify-center lg:gap-3">{children}</div>
    </div>
  );
}

/** The biggest box of this shape (width over height) that fits the space left over. */
export function Fit({ ratio, children }: { ratio: number; children: ReactNode }) {
  return (
    <div className="flex min-h-24 flex-1 basis-0 items-center justify-center [container-type:size]">
      <div
        className="@container relative overflow-hidden rounded-2xl border-2 border-line select-none"
        // Worked out from the shape of the drawing.
        style={{ aspectRatio: ratio, width: `min(100cqw, ${ratio * 100}cqh)` }}
      >
        {children}
      </div>
    </div>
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

/** Try until it is right. `onRight` gets whether the first try was right; `next` shows once it is solved. */
export function Ask({ question, seed = '', onRight, next }: { question: Question; seed?: string; onRight: (firstTry: boolean) => void; next: ReactNode }) {
  const [tried, setTried] = useState<string[]>([]);
  const answer = question.options[0]!;
  const solved = tried.includes(answer);
  const options = shuffled(question.options, question.id + seed);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-2 lg:gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="m-0 text-xl leading-snug font-bold short:text-lg">{question.ask}</h2>
        <ReadAloud text={`${question.ask} ${options.join('. Or, ')}.`} label="Read the question" />
      </div>
      <div className="flex flex-col gap-2 landscape:grid landscape:grid-cols-3">
        {options.map((option) => {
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
              className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border-2 px-4 py-1.5 text-left text-base leading-snug font-semibold text-ink select-none ${
                right ? 'border-success bg-success-soft' : wrong ? 'border-line bg-panel text-muted line-through' : 'cursor-pointer border-line bg-paper hover:border-accent active:bg-panel disabled:cursor-default disabled:border-line disabled:opacity-60'
              }`}
            >
              <span>{option}</span>
              {right ? <Icon d={ICONS.check} className="size-5 shrink-0 text-success" /> : null}
            </button>
          );
        })}
      </div>
      {/* The room is kept from the start, so the answers never move under a finger. */}
      <div className="flex min-h-[8.3rem] flex-col gap-2 short:min-h-12 landscape:flex-row landscape:items-start">
        {tried.length > 0 ? <div className="min-w-0 landscape:flex-1"><Say tone={solved ? 'good' : 'oops'} text={solved ? `Yes! ${question.why}` : 'Not that one. Have another go.'} label="Read the answer" /></div> : null}
        {solved ? <div className="flex flex-col landscape:self-center">{next}</div> : null}
      </div>
    </div>
  );
}
