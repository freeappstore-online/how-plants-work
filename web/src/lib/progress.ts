import { useSyncExternalStore } from 'react';
import { getPreference, setPreference } from '@freeappstore/sdk/persist';
import { type GardenState, isGardenState } from './garden';

/** Everything the app remembers. It stays on this device. */
export interface Progress {
  labs: string[];
  tried: string[];
  seeds: string[];
  missed: string[];
  bestQuiz: number;
  /** The one plant of the first version. Moved into `beds` when read, and kept so that version still loads. */
  garden: GardenState | null;
  /** Every plant being grown, one of each kind at most. */
  beds?: GardenState[];
}

const NAMESPACE = 'how-plants-work';
const KEY = 'progress';
const EMPTY: Progress = { labs: [], tried: [], seeds: [], missed: [], bestQuiz: 0, garden: null, beds: [] };

const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

export function isProgress(value: unknown): value is Progress {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Partial<Progress>;
  return (
    isStrings(p.labs) &&
    isStrings(p.tried) &&
    isStrings(p.seeds) &&
    isStrings(p.missed) &&
    typeof p.bestQuiz === 'number' &&
    (p.garden === null || isGardenState(p.garden)) &&
    (p.beds === undefined || (Array.isArray(p.beds) && p.beds.every(isGardenState)))
  );
}

const moveIn = (p: Progress): Progress => (p.garden ? { ...p, garden: null, beds: [...(p.beds ?? []).filter((b) => b.species !== p.garden!.species), p.garden] } : p);

/** `unreadable` data is left alone: this visit still works, but writes nothing over it. */
function load(): { value: Progress; saving: boolean; unreadable: boolean } {
  const result = getPreference(NAMESPACE, KEY, isProgress);
  if (!result.ok) return { value: EMPTY, saving: false, unreadable: result.reason !== 'unavailable' };
  return { value: result.value ? moveIn(result.value) : EMPTY, saving: true, unreadable: false };
}

let state = load();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updateProgress(change: (current: Progress) => Progress) {
  const value = change(state.value);
  if (value === state.value) return;
  const saving = !state.unreadable && setPreference(NAMESPACE, KEY, value, isProgress).ok;
  state = { ...state, value, saving };
  for (const listener of listeners) listener();
}

export const addTo = (key: 'labs' | 'tried' | 'seeds', id: string) =>
  updateProgress((p) => (p[key].includes(id) ? p : { ...p, [key]: [...p[key], id] }));

export const removeFrom = (key: 'tried', id: string) =>
  updateProgress((p) => ({ ...p, [key]: p[key].filter((item) => item !== id) }));

/** Plants, or replaces, the bed of this kind. */
export const setBed = (bed: GardenState) =>
  updateProgress((p) => ({ ...p, beds: [...(p.beds ?? []).filter((b) => b.species !== bed.species), bed] }));

/** The person asked to start over, so this may replace data the app could not read. */
export const resetProgress = () => {
  state = { ...state, unreadable: false };
  updateProgress(() => ({ ...EMPTY }));
};

/** `saving` is false when this browser would not keep the last change. */
export function useProgress() {
  return useSyncExternalStore(subscribe, () => state);
}
