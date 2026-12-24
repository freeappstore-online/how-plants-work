import type { SpeciesId } from '../lib/garden';
import { Bloom, Leaf } from './parts';

/** A plant at any moment of its life. `grown` and `droop` run from 0 to 1. The base is at 0,0. */
export function GardenPlant({ kind, grown, droop, pale }: { kind: SpeciesId; grown: number; droop: number; pale: boolean }) {
  if (grown <= 0) return null;
  const leaf = pale ? 'fill-leaf-soft' : 'fill-leaf';

  if (kind === 'cactus') {
    const h = 24 + grown * 96;
    const w = 26 + grown * 22;
    return (
      <g>
        <rect x={-w / 2} y={-h} width={w} height={h + 4} rx={w / 2} className={droop > 0.5 ? 'fill-leaf-soft' : 'fill-leaf'} />
        {grown > 0.45 ? <path d={`M${w / 2 - 4} ${-h * 0.45}h14q8 0 8-8v${-h * 0.2}`} className={`fill-none ${droop > 0.5 ? 'stroke-leaf-soft' : 'stroke-leaf'}`} strokeWidth="15" strokeLinecap="round" /> : null}
        {[-0.25, 0, 0.25].map((x) => (
          <path key={x} d={`M${w * x} ${-h + 12}V-2`} className="stroke-leaf-deep" strokeWidth="1.5" strokeDasharray="1 8" strokeLinecap="round" />
        ))}
        {Array.from({ length: Math.floor(h / 16) }, (_, i) => (
          <path key={i} d={`M${-w / 2 + 1} ${-10 - i * 16}l-6-3M${w / 2 - 1} ${-10 - i * 16}l6-3`} className="stroke-seed-deep" strokeWidth="1.5" strokeLinecap="round" />
        ))}
        {grown >= 1 ? <Bloom x={0} y={-h - 4} r={16} petals={8} className="fill-rose" /> : null}
      </g>
    );
  }

  if (kind === 'fern') {
    const count = 3 + Math.round(grown * 6);
    const reach = 26 + grown * 74;
    return (
      <g>
        {Array.from({ length: count }, (_, i) => {
          const spread = (i / (count - 1)) * 2 - 1;
          return (
            <g key={i} transform={`rotate(${spread * (52 + droop * 34)})`}>
              <path d={`M0 0Q${spread * 6} ${-reach * 0.6} ${spread * 16} ${-reach}`} className="fill-none stroke-leaf-deep" strokeWidth="2" strokeLinecap="round" />
              {Array.from({ length: 6 }, (_, j) => {
                const t = 0.25 + j * 0.13;
                const size = reach * 0.24 * (1.15 - t * 0.8);
                return (
                  <g key={j}>
                    <Leaf x={spread * 14 * t} y={-reach * t} size={size} angle={-28} className={leaf} />
                    <Leaf x={spread * 14 * t} y={-reach * t} size={size} angle={208} className={leaf} />
                    {grown >= 1 ? <circle cx={spread * 14 * t + size * 0.5} cy={-reach * t - size * 0.2} r="1.6" className="fill-seed-deep" /> : null}
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>
    );
  }

  const tall = kind === 'sunflower' ? 128 : 112;
  const h = 10 + grown * tall;
  const pairs = Math.max(1, Math.round(grown * (kind === 'sunflower' ? 4 : 5)));
  const lean = droop * 26;
  return (
    <g>
      <path d={`M0 4Q0 ${-h * 0.6} ${lean} ${-h + droop * 18}`} className="fill-none stroke-leaf-deep" strokeWidth={3 + grown * 3} strokeLinecap="round" />
      {Array.from({ length: pairs }, (_, i) => {
        const t = 0.3 + (i / Math.max(1, pairs)) * 0.62;
        const size = (16 + grown * 26) * (1.1 - t * 0.45);
        const x = lean * t * t;
        const y = -h * t;
        return (
          <g key={i}>
            <Leaf x={x} y={y} size={size} angle={-24 + droop * 72} className={leaf} />
            <Leaf x={x} y={y} size={size} angle={204 - droop * 72} className={leaf} />
          </g>
        );
      })}
      {kind === 'sunflower' && grown > 0.7 && grown < 1 ? <circle cx={lean} cy={-h + droop * 18} r={6 + (grown - 0.7) * 26} className="fill-leaf" /> : null}
      {kind === 'sunflower' && grown >= 1 ? <Bloom x={lean} y={-h} r={34} petals={14} /> : null}
      {kind === 'bean' && grown > 0.6 && grown < 1 ? <Bloom x={lean} y={-h} r={9} petals={5} className="fill-rose" /> : null}
      {kind === 'bean' && grown >= 1
        ? [0.45, 0.65, 0.85].map((t, i) => (
            <path key={t} d={`M${lean * t * t} ${-h * t}q${i % 2 ? -14 : 14} 6 ${i % 2 ? -12 : 12} 30`} className="fill-none stroke-leaf-soft" strokeWidth="7" strokeLinecap="round" />
          ))
        : null}
    </g>
  );
}
