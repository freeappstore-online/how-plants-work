export interface Flower { id: string; kind: 'rose' | 'yellow'; x: number; y: number }
export const FLOWERS: Flower[] = [
  { id: 'a', kind: 'rose', x: 58, y: 118 },
  { id: 'b', kind: 'yellow', x: 122, y: 176 },
  { id: 'c', kind: 'rose', x: 182, y: 104 },
  { id: 'd', kind: 'yellow', x: 248, y: 168 },
  { id: 'e', kind: 'rose', x: 308, y: 112 },
];
export const BEST_FLIGHTS = 7;
export interface Trip { at: string | null; done: string[]; flights: number }
export const flowerOf = (id: string | null) => FLOWERS.find((f) => f.id === id);
/** The bee carries pollen from the flower it was just on. It only works on another flower of the same kind. */
export function fly(trip: Trip, to: string): Trip {
  if (trip.at === to) return trip;
  const works = trip.at !== null && flowerOf(trip.at)?.kind === flowerOf(to)?.kind && !trip.done.includes(to);
  return { at: to, done: works ? [...trip.done, to] : trip.done, flights: trip.flights + 1 };
}
