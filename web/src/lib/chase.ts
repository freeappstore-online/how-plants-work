/** The light chase: a bean tip climbs a box with glass shelves, bending towards the lamp. */
export interface Shelf { y: number; gap: [number, number] }
export const SHELVES: Shelf[] = [
  { y: 214, gap: [232, 312] },
  { y: 154, gap: [48, 128] },
  { y: 94, gap: [214, 294] },
];
export const FLOOR = 262;
export const FINISH = 52;
export const WALL = { left: 30, right: 330 };
export interface Tip { x: number; y: number }
export const SEEDLING: Tip = { x: 180, y: FLOOR - 14 };

export function growTip(tip: Tip, lamp: number, seconds: number): Tip {
  const side = Math.max(-1, Math.min(1, (lamp - tip.x) / 40));
  const x = Math.max(WALL.left, Math.min(WALL.right, tip.x + side * 46 * seconds));
  let y = tip.y - 26 * seconds;
  for (const shelf of SHELVES) {
    const under = shelf.y + 8;
    if (tip.y >= under && y < under && (x < shelf.gap[0] || x > shelf.gap[1])) y = under;
  }
  return { x, y: Math.max(FINISH, y) };
}
export const reachedLight = (tip: Tip) => tip.y <= FINISH;
