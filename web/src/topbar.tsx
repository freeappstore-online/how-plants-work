import { createContext, type ReactNode, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Icon, ICONS } from './ui';

/** The empty part of the Shell's top bar. Screens fill it, so no title row takes height from the game. */
export const TopSlot = createContext<HTMLElement | null>(null);

export function TopBar({ title, back, children }: { title?: string; back?: { label: string; onClick: () => void }; children?: ReactNode }) {
  const slot = useContext(TopSlot);
  if (!slot) return null;
  return createPortal(
    <>
      {back ? (
        <button type="button" aria-label={back.label} onClick={back.onClick} className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-accent active:bg-line lg:w-auto lg:gap-1 lg:px-3">
          <Icon d={ICONS.back} />
          <span aria-hidden="true" className="hidden text-base font-bold lg:inline">{back.label}</span>
        </button>
      ) : null}
      {/* The screen's own h1 says this too, so it is not read twice. */}
      <p aria-hidden="true" className={`m-0 min-w-0 flex-1 truncate text-lg font-bold lg:hidden ${back ? '' : 'pl-2'}`}>{title}</p>
      {children}
    </>,
    slot,
  );
}

export function TopButton({ label, icon, onClick, lit }: { label: string; icon: string; onClick: () => void; lit?: boolean }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 active:bg-line ${lit ? 'bg-accent-soft text-accent' : 'bg-transparent text-accent'}`}>
      <Icon d={icon} />
    </button>
  );
}
