/** The root maze: # stone, W water, M mineral, . soil. The root starts above the middle of the top row. */
export const MAPS: string[][] = [
  ['..#....', '.W..#W.', '#...M..', '..#..#.', 'M....W.', '.#W.#.M', '...#...'],
  ['.....#.', '#.#..W.', 'W...#..', '..#...M', '.M..W#.', '#..#..W', 'W...M..'],
  ['.W.#.M.', '.....#.', '#.#....', 'M...#W.', '..W....', '.#..#.#', '.W.M..W'],
];
export const COLS = 7;
export const START_SUGAR = 9;
export const SUGAR_PER_DROP = 3;
export const NEED = { W: 3, M: 2 };

export interface Maze {
  map: number;
  /** Grown cells, in order, each with the cell it grew from (-1 is the plant). */
  roots: { cell: number; from: number }[];
  sugar: number;
  got: { W: number; M: number };
}

export const cellAt = (map: number, cell: number) => MAPS[map]![Math.floor(cell / COLS)]![cell % COLS]!;
export const START = Math.floor(COLS / 2);
export const newMaze = (map: number): Maze => ({ map, roots: [{ cell: START, from: -1 }], sugar: START_SUGAR, got: { W: 0, M: 0 } });

export function neighbours(cell: number, rows: number): number[] {
  const col = cell % COLS;
  const list = [cell - COLS, cell + COLS];
  if (col > 0) list.push(cell - 1);
  if (col < COLS - 1) list.push(cell + 1);
  return list.filter((c) => c >= 0 && c < rows * COLS);
}

/** Where a root could grow into `cell` from, newest first, or -1. */
export function growsFrom(maze: Maze, cell: number): number {
  if (maze.roots.some((r) => r.cell === cell) || cellAt(maze.map, cell) === '#') return -1;
  const near = neighbours(cell, MAPS[maze.map]!.length);
  for (let i = maze.roots.length - 1; i >= 0; i--) if (near.includes(maze.roots[i]!.cell)) return maze.roots[i]!.cell;
  return -1;
}

export const mazeWon = (m: Maze) => m.got.W >= NEED.W && m.got.M >= NEED.M;
export const mazeLost = (m: Maze) => !mazeWon(m) && m.sugar <= 0;

export function grow(maze: Maze, cell: number): Maze {
  const from = growsFrom(maze, cell);
  if (from < 0 || maze.sugar <= 0 || mazeWon(maze)) return maze;
  const what = cellAt(maze.map, cell);
  return {
    ...maze,
    roots: [...maze.roots, { cell, from }],
    sugar: maze.sugar - 1 + (what === 'W' ? SUGAR_PER_DROP : 0),
    got: { W: maze.got.W + (what === 'W' ? 1 : 0), M: maze.got.M + (what === 'M' ? 1 : 0) },
  };
}
