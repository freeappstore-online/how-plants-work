import { useState } from 'react';
import { Cloud, Drop, Leaf, Sky, Soil, Sun } from '../art/parts';
import { useClock, useEased, useFlow } from '../lib/motion';
import { Pick } from '../ui';
import { LabFrame } from './LabFrame';
import type { LabProps } from './types';

type Light = 'night' | 'cloudy' | 'sunny';
export interface Weather { light: Light; air: 'damp' | 'dry'; wind: 'still' | 'breezy'; soil: 'wet' | 'dry' }

/** How fast water climbs, 0 to 100, and whether the plant loses water faster than it drinks. */
export function waterLift(w: Weather): { speed: number; droops: boolean } {
  const pull = { night: 12, cloudy: 55, sunny: 100 }[w.light] * (w.air === 'damp' ? 0.5 : 1) * (w.wind === 'still' ? 0.7 : 1);
  return { speed: Math.round(w.soil === 'dry' ? pull * 0.15 : pull), droops: w.soil === 'dry' && w.light !== 'night' };
}

export function StemLab(props: LabProps) {
  const [weather, setWeather] = useState<Weather>({ light: 'cloudy', air: 'damp', wind: 'still', soil: 'wet' });
  const [won, setWon] = useState({ fast: false, droop: false });
  const [touched, setTouched] = useState(false);
  const time = useClock();
  const { speed, droops } = waterLift(weather);
  const droop = useEased(droops ? 1 : 0, 2);
  const set = (change: Partial<Weather>) => {
    const next = { ...weather, ...change };
    const result = waterLift(next);
    setTouched(true);
    setWeather(next);
    setWon({ fast: won.fast || result.speed === 100, droop: won.droop || result.droops });
  };
  const drops = Math.round(speed / 12);
  const flow = useFlow(0.08 + speed / 180);
  const leaves = [[86, 34], [128, 44], [170, 50]] as const;

  let text = `Water lift is at ${speed} out of 100.`;
  if (droops) text = 'The leaves are losing water faster than the roots can find it, so the plant droops.';
  else if (speed === 100) text = 'Top speed! Warm, dry, moving air pulls water out of the leaves, and more climbs up behind it.';
  else if (weather.light === 'night') text = `${text} At night most leaf holes close, so the lift nearly stops.`;
  else if (weather.air === 'damp') text = `${text} Damp air is already full of water, so leaves dry out slowly.`;
  else if (weather.wind === 'still') text = `${text} What could blow the damp air away from the leaves?`;

  return (
    <LabFrame
      {...props}
      title="Water lift"
      mission="Stems lift water with no pump. Change the weather to reach top speed, then make the plant droop."
      ratio={360 / 330}
      said={touched ? text : null}
      tone={droops ? 'oops' : speed === 100 ? 'good' : 'plain'}
      won={won.fast && won.droop}
      facts={[
        'Water escapes from tiny holes in the leaves. This is called transpiration.',
        'As water leaves the top, it pulls more water up the stem, like sucking on a straw.',
        'The water climbs inside thin tubes called xylem. Say it like this: ZY-lem.',
        'Water also keeps soft plants stiff. Without enough, they wilt.',
      ]}
      question={{ id: 'stem', ask: 'What pulls water up a stem?', options: ['Water leaving the leaves', 'A tiny heart in the roots', 'Worms pushing from below'], why: 'Each drop that leaves the top tugs the next ones up behind it.' }}
      scene={
        <svg viewBox="0 0 360 330" className="block size-full" role="img" aria-label={`A plant with see-through stem. Water speed ${speed} out of 100.${droops ? ' The plant is drooping.' : ''}`}>
          <Sky height={270} className={weather.light === 'night' ? 'fill-night' : weather.light === 'cloudy' ? 'fill-air-low' : 'fill-air'} />
          {weather.light === 'sunny' ? <Sun x={304} y={50} r={22} spin={time * 6} /> : null}
          {weather.light === 'night' ? <path d="M306 28a24 24 0 1 0 18 38a20 20 0 0 1-18-38" className="fill-moon" /> : null}
          {weather.light === 'cloudy' ? <><Cloud x={292} y={52} /><Cloud x={70} y={38} s={0.8} /></> : null}
          {weather.air === 'damp' ? [40, 96, 262, 326, 60, 300].map((x, i) => <circle key={x} cx={x} cy={96 + ((i * 47) % 130)} r="3" className="fill-water-soft" />) : null}
          {weather.wind === 'breezy' ? [70, 130, 206].map((y, i) => <path key={y} transform={`translate(${((time * 70 + i * 120) % 440) - 90} ${y})`} d="M0 0h52q12 0 10-9q-4-7-10-2" className="fill-none stroke-stone" strokeWidth="3" strokeLinecap="round" />) : null}
          <Soil top={262} height={330} />
          {weather.soil === 'wet' ? [50, 110, 250, 310].map((x) => <Drop key={x} x={x} y={300} r={7} className="fill-water-soft" />) : <path d="M60 270l8 22M272 270l-8 26M130 270l-4 16" className="stroke-soil-deep" strokeWidth="3" strokeLinecap="round" />}
          <path d="M180 262V300M180 280l-36 26M180 284l38 24" className="fill-none stroke-root" strokeWidth="6" strokeLinecap="round" />
          {leaves.map(([y, size], i) => (
            <g key={y}>
              <Leaf x={180 + droop * (20 - i * 8)} y={y + droop * (34 - i * 10)} size={size * 1.55} angle={-18 + droop * 82} />
              <Leaf x={180 + droop * (20 - i * 8)} y={y + droop * (34 - i * 10)} size={size * 1.55} angle={198 - droop * 82} />
            </g>
          ))}
          <path d={`M180 264Q180 160 ${180 + droop * 22} ${72 + droop * 34}`} className="fill-none stroke-leaf-soft" strokeWidth="22" strokeLinecap="round" />
          <path d={`M180 300Q180 160 ${180 + droop * 22} ${76 + droop * 34}`} className="fill-none stroke-glass" strokeWidth="9" strokeLinecap="round" opacity="0.75" />
          {Array.from({ length: drops }, (_, i) => {
            const t = (flow + i / drops) % 1;
            return <Drop key={i} x={180 + droop * 22 * t * t} y={296 - t * (218 - droop * 34)} r={5.5} />;
          })}
          {Array.from({ length: Math.round(speed / 14) }, (_, i) => {
            const t = (flow * 1.3 + i * 0.37) % 1;
            const side = i % 2 ? 1 : -1;
            const [y, size] = leaves[i % 3]!;
            return <circle key={i} cx={180 + side * size * (0.7 + t * 0.6)} cy={y - 8 - t * 34} r={2.5 + t * 3} className="fill-water" opacity={0.8 * (1 - t)} />;
          })}
          <g transform="translate(18 88)">
            <rect width="14" height="130" rx="7" className="fill-glass stroke-stone" strokeWidth="2" />
            <rect x="2.5" y={2.5 + 1.25 * (100 - speed)} width="9" height={1.25 * speed} rx="4.5" className="fill-water" />
          </g>
        </svg>
      }
    >
      <ul className="m-0 flex list-none justify-around gap-2 p-0 text-[0.95rem] font-bold">
        <li className={won.fast ? 'text-success' : ''}>{won.fast ? 'Done: ' : 'To do: '}top speed</li>
        <li className={won.droop ? 'text-success' : ''}>{won.droop ? 'Done: ' : 'To do: '}make it droop</li>
      </ul>
      <div className="flex flex-wrap gap-1.5">
        <Pick label="Light" value={weather.light} options={[{ id: 'night', name: 'Night' }, { id: 'cloudy', name: 'Cloudy' }, { id: 'sunny', name: 'Sunny' }]} onPick={(light) => set({ light })} />
        <Pick label="Soil" value={weather.soil} options={[{ id: 'wet', name: 'Damp soil' }, { id: 'dry', name: 'Dry soil' }]} onPick={(soil) => set({ soil })} />
        <Pick label="Air" value={weather.air} options={[{ id: 'damp', name: 'Damp air' }, { id: 'dry', name: 'Dry air' }]} onPick={(air) => set({ air })} />
        <Pick label="Wind" value={weather.wind} options={[{ id: 'still', name: 'Still' }, { id: 'breezy', name: 'Breezy' }]} onPick={(wind) => set({ wind })} />
      </div>
    </LabFrame>
  );
}
