import { expect, it } from 'vitest';
import { growTip, reachedLight, SEEDLING, SHELVES } from './chase';
import { addWater, nextDay, plant, SPECIES, speciesOf, stageOf } from './garden';
import { COLS, MAPS, NEED, newMaze, growsFrom } from './maze';
import { BEST_FLIGHTS, FLOWERS, fly, type Trip } from './pollen';

it('has well formed soil maps with enough water and minerals', () => {
  MAPS.forEach((map, i) => {
    expect(map.every((row) => row.length === COLS)).toBe(true);
    const all = map.join('');
    expect(all.split('W').length - 1).toBeGreaterThanOrEqual(NEED.W);
    expect(all.split('M').length - 1).toBeGreaterThanOrEqual(NEED.M);
    expect(Array.from(all, (_, cell) => growsFrom(newMaze(i), cell)).some((from) => from >= 0)).toBe(true);
  });
});

it('lets a steered bean reach the top, and a still lamp gets it stuck', () => {
  let tip = SEEDLING;
  for (let i = 0; i < 3600 && !reachedLight(tip); i++) {
    const shelf = SHELVES.find((s) => tip.y > s.y);
    tip = growTip(tip, shelf ? (shelf.gap[0] + shelf.gap[1]) / 2 : 180, 1 / 60);
  }
  expect(reachedLight(tip)).toBe(true);
  tip = SEEDLING;
  for (let i = 0; i < 3600; i++) tip = growTip(tip, 180, 1 / 60);
  expect(reachedLight(tip)).toBe(false);
});

it('knows the fewest flights that pollinate every flower', () => {
  let edge: Trip[] = [{ at: null, done: [], flights: 0 }];
  while (!edge.some((t) => t.done.length === FLOWERS.length)) {
    const seen = new Map<string, Trip>();
    for (const trip of edge) for (const f of FLOWERS) {
      const next = fly(trip, f.id);
      if (next !== trip) seen.set(`${next.at}:${[...next.done].sort().join()}`, next);
    }
    edge = [...seen.values()];
  }
  expect(edge[0]!.flights).toBe(BEST_FLIGHTS);
});

it('rewards good care of every garden plant', () => {
  for (const kind of SPECIES) {
    let garden = { ...plant(kind.id), spot: kind.spots[0]! };
    for (let i = 0; i < 60 && stageOf(garden) !== 'finished'; i++) {
      if (garden.water < speciesOf(kind.id).dry + 14) garden = addWater(garden);
      garden = nextDay(garden);
    }
    expect(stageOf(garden)).toBe('finished');
  }
});
