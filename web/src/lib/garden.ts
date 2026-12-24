/** The Garden's rules, kept free of React so they can be tested. */
export type Spot = 'sunny' | 'bright' | 'shady';
export type SpeciesId = 'sunflower' | 'bean' | 'cactus' | 'fern';

export interface Species {
  id: SpeciesId;
  name: string;
  likes: string;
  spots: Spot[];
  /** Soil water used per day, out of 100. */
  thirst: number;
  /** Comfortable soil water, out of 100. */
  dry: number;
  wet: number;
  /** Growth on a good day, out of 100. */
  pace: number;
  finish: string;
  fact: string;
}

export const SPECIES: Species[] = [
  {
    id: 'sunflower', name: 'Sunflower', likes: 'Lots of sun, steady water',
    spots: ['sunny'], thirst: 15, dry: 18, wet: 88, pace: 9,
    finish: 'It opened a flower head. Every tiny flower inside can make one seed.',
    fact: 'One sunflower head is really hundreds of tiny flowers packed together.',
  },
  {
    id: 'bean', name: 'Bean', likes: 'Sun, plenty of water',
    spots: ['sunny', 'bright'], thirst: 18, dry: 22, wet: 88, pace: 11,
    finish: 'The flowers turned into pods, and the pods are full of new beans.',
    fact: 'Beans team up with helpful bacteria in their roots that catch nitrogen from the air.',
  },
  {
    id: 'cactus', name: 'Cactus', likes: 'Full sun, hardly any water',
    spots: ['sunny'], thirst: 4, dry: 3, wet: 55, pace: 7,
    finish: 'A bright flower popped out of the top. Real cactuses can take years to do that.',
    fact: 'A cactus makes its food in its green stem, because its leaves have become spines.',
  },
  {
    id: 'fern', name: 'Fern', likes: 'Shade, damp soil',
    spots: ['shady', 'bright'], thirst: 14, dry: 28, wet: 94, pace: 9,
    finish: 'Brown dots grew under the leaves. They hold spores, because ferns never make seeds.',
    fact: 'Ferns were growing on Earth long before the first flower opened.',
  },
];

export const speciesOf = (id: SpeciesId): Species => SPECIES.find((s) => s.id === id) ?? SPECIES[0]!;

export interface GardenState {
  species: SpeciesId;
  spot: Spot;
  day: number;
  water: number;
  health: number;
  growth: number;
  note: string;
}

const between = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function isGardenState(value: unknown): value is GardenState {
  if (typeof value !== 'object' || value === null) return false;
  const g = value as Partial<GardenState>;
  return (
    SPECIES.some((s) => s.id === g.species) &&
    (g.spot === 'sunny' || g.spot === 'bright' || g.spot === 'shady') &&
    [g.day, g.water, g.health, g.growth].every((n) => typeof n === 'number' && Number.isFinite(n)) &&
    typeof g.note === 'string'
  );
}

export function plant(species: SpeciesId): GardenState {
  return {
    species, spot: 'bright', day: 0, water: 45, health: 80, growth: 0,
    note: 'Your seed is in the soil. Pick a spot, check the water, then press Next day.',
  };
}

export const CUP = 25;
export const addWater = (g: GardenState): GardenState => ({ ...g, water: Math.min(100, g.water + CUP) });

export type Stage = 'asleep' | 'sprout' | 'growing' | 'finished' | 'gone';
export function stageOf(g: GardenState): Stage {
  if (g.health <= 0) return 'gone';
  if (g.growth >= 100) return 'finished';
  if (g.growth >= 25) return 'growing';
  return g.growth > 0 ? 'sprout' : 'asleep';
}

export function nextDay(g: GardenState): GardenState {
  const kind = speciesOf(g.species);
  const stage = stageOf(g);
  if (stage === 'gone' || stage === 'finished') return g;

  const heat = g.spot === 'sunny' ? 1.2 : g.spot === 'bright' ? 1 : 0.7;
  const water = between(Math.round(g.water - kind.thirst * heat), 0, 100);
  // A plant lives through the day on the water it had, so judge the middle of the day.
  const midday = (g.water + water) / 2;
  const goodSpot = kind.spots.includes(g.spot);
  let health = g.health;
  let growth = g.growth;
  let note: string;

  if (midday < kind.dry) {
    health -= 13;
    note = 'Too dry. With no water to hold them up, the leaves droop.';
  } else if (midday > kind.wet) {
    health -= 12;
    note = 'Too wet. Soggy soil has no air in it, and roots need air to breathe.';
  } else if (!goodSpot && g.spot === 'sunny') {
    health -= 9;
    growth += kind.pace * 0.4;
    note = `Too bright. ${kind.name} leaves are made for shade, and strong sun scorches them.`;
  } else if (!goodSpot) {
    health -= 5;
    growth += kind.pace * 0.4;
    note = 'Not enough light. The leaves can only make a little sugar, so it grows slowly.';
  } else {
    health += 10;
    growth += kind.pace;
    note = 'A good day. Light, water and air all turned into new plant.';
  }
  const next = { ...g, day: g.day + 1, water, health: between(health, 0, 100), growth: between(growth, 0, 100) };
  const now = stageOf(next);
  if (now === 'gone') note = `${note} Your plant has died, and that is how gardeners learn. It will feed the soil for the next one.`;
  if (now === 'finished') note = kind.finish;
  return { ...next, note };
}
