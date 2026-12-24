import { type MouseEvent, useState } from 'react';
import { Drop, Leaf } from '../art/parts';
import { cellAt, COLS, grow, growsFrom, MAPS, mazeLost, mazeWon, NEED, newMaze, START } from '../lib/maze';
import { Button } from '../ui';
import { LabFrame } from './LabFrame';
import type { LabProps } from './types';

const SIZE = 360 / COLS;
const TOP = 44;
const centre = (cell: number) => ({ x: (cell % COLS) * SIZE + SIZE / 2, y: TOP + Math.floor(cell / COLS) * SIZE + SIZE / 2 });
const NAMES: Record<string, string> = { W: 'water', M: 'minerals', '#': 'stone', '.': 'soil' };

export function RootLab(props: LabProps) {
  /** Squares are small on a small phone, so a near miss still grows into the closest one. */
  const near = (e: MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 360;
    const y = ((e.clientY - box.top) / box.height) * height;
    const away = (cell: number) => Math.hypot(centre(cell).x - x, centre(cell).y - y);
    const open = Array.from({ length: rows * COLS }, (_, cell) => cell).filter((cell) => growsFrom(maze, cell) >= 0);
    const best = open.sort((a, b) => away(a) - away(b))[0];
    if (best !== undefined && away(best) < SIZE) setMaze(grow(maze, best));
  };
  const [maze, setMaze] = useState(() => newMaze(0));
  const rows = MAPS[maze.map]!.length;
  const height = TOP + rows * SIZE;
  const won = mazeWon(maze);
  const lost = mazeLost(maze);
  const newest = maze.roots.at(-1)!;
  const landed = cellAt(maze.map, newest.cell);

  let text: string | null = maze.roots.length > 1 ? 'Each step uses 1 sugar. Look for water first.' : null;
  if (won) text = 'You did it! The roots are drinking, and the plant is held tight in the soil.';
  else if (lost) text = 'Out of sugar! The roots had to stop. Head for water early, because it helps the leaves make more.';
  else if (maze.roots.length > 1 && landed === 'W') text = 'Water! It goes up to the leaves, and the leaves send 3 more sugars down.';
  else if (maze.roots.length > 1 && landed === 'M') text = 'Minerals! Plants need tiny amounts of these to stay green and strong.';

  return (
    <LabFrame
      {...props}
      title="Root explorer"
      mission={`Tap the soil next to a root to grow it. Find ${NEED.W} drops of water and ${NEED.M} minerals before the sugar runs out.`}
      ratio={360 / height}
      said={text}
      tone={won ? 'good' : lost ? 'oops' : 'plain'}
      won={won}
      facts={[
        'Roots drink water and take in minerals from the soil.',
        'They also hold the plant still, so wind and rain cannot push it over.',
        'Roots live in the dark and cannot make food. The leaves send sugar down to them.',
        'Most of the drinking is done by root hairs, which are thinner than your own hair.',
      ]}
      question={{ id: 'root', ask: 'Where do roots get the sugar they need to grow?', options: ['From the leaves', 'From the soil', 'From worms'], why: 'Leaves make sugar with sunlight and send some of it down to the roots.' }}
      scene={
        <>
          <svg viewBox={`0 0 360 ${height}`} className="block size-full" aria-hidden="true" onClick={near}>
            <rect width="360" height={TOP} className="fill-air" />
            <rect y={TOP} width="360" height={height - TOP} className="fill-soil" />
            <path d={`M${centre(START).x} ${TOP + 4}V20`} className="stroke-leaf-deep" strokeWidth="7" strokeLinecap="round" />
            <Leaf x={centre(START).x} y={24} size={46} angle={-12} />
            <Leaf x={centre(START).x} y={24} size={46} angle={192} />
            {Array.from({ length: rows * COLS }, (_, cell) => {
              const { x, y } = centre(cell);
              const what = cellAt(maze.map, cell);
              const taken = maze.roots.some((r) => r.cell === cell);
              const open = !won && !lost && growsFrom(maze, cell) >= 0;
              return (
                <g key={cell}>
                  {open ? <rect x={x - SIZE / 2 + 3} y={y - SIZE / 2 + 3} width={SIZE - 6} height={SIZE - 6} rx="10" className="fill-soil-soft stroke-root" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.75" /> : null}
                  {what === '#' ? <path d={`M${x - 19} ${y + 8}q-2-20 14-24q20-2 24 12q4 18-14 20q-20 2-24-8z`} className="fill-stone" /> : null}
                  {what === 'W' && !taken ? <Drop x={x} y={y} r={12} /> : null}
                  {what === 'M' && !taken ? <path d={`M${x} ${y - 13}l11 8l-4 15h-14l-4-15z`} className="fill-mineral stroke-glass" strokeWidth="1.5" /> : null}
                </g>
              );
            })}
            {maze.roots.map(({ cell, from }, i) => {
              const to = centre(cell);
              const start = from < 0 ? { x: to.x, y: TOP } : centre(from);
              return (
                <g key={cell}>
                  <path d={`M${start.x} ${start.y}Q${(start.x + to.x) / 2 + (i % 2 ? 6 : -6)} ${(start.y + to.y) / 2 + 4} ${to.x} ${to.y}`} className="fill-none stroke-root" strokeWidth={Math.max(4, 10 - i * 0.4)} strokeLinecap="round" />
                  <path d={`M${to.x} ${to.y}l-9 6M${to.x} ${to.y}l9 5M${to.x} ${to.y}l-3 10`} className="fill-none stroke-root" strokeWidth="1.2" strokeLinecap="round" />
                </g>
              );
            })}
          </svg>
          {/* Real buttons over the drawing; their place is computed from the grid. */}
          {Array.from({ length: rows * COLS }, (_, cell) => {
            if (won || lost || growsFrom(maze, cell) < 0) return null;
            return (
              <button
                key={cell}
                type="button"
                aria-label={`Grow into ${NAMES[cellAt(maze.map, cell)]}, row ${Math.floor(cell / COLS) + 1}, column ${(cell % COLS) + 1}`}
                onClick={() => setMaze(grow(maze, cell))}
                className="absolute cursor-pointer rounded-lg active:bg-root/40"
                style={{ left: `${((cell % COLS) / COLS) * 100}%`, top: `${((TOP + Math.floor(cell / COLS) * SIZE) / height) * 100}%`, width: `${100 / COLS}%`, height: `${(SIZE / height) * 100}%` }}
              />
            );
          })}
        </>
      }
    >
      <dl className="m-0 flex justify-between gap-2 rounded-xl bg-panel px-3 py-1 text-[0.95rem]">
        {[['Sugar', maze.sugar], ['Water', `${maze.got.W} of ${NEED.W}`], ['Minerals', `${maze.got.M} of ${NEED.M}`]].map(([name, value]) => (
          <div key={name} className="flex gap-1.5">
            <dt className="text-muted">{name}</dt>
            <dd className="m-0 font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-2 gap-2">
        <Button tone={lost ? 'main' : 'plain'} onClick={() => setMaze(newMaze(maze.map))}>Start again</Button>
        <Button tone="plain" onClick={() => setMaze(newMaze((maze.map + 1) % MAPS.length))}>New soil</Button>
      </div>
    </LabFrame>
  );
}
