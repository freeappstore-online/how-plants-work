import { useState } from 'react';
import { Sun } from '../art/parts';
import { Button, LabFrame, Pick, Report } from '../ui';
import type { LabProps } from './types';

type Place = 'desert' | 'pond' | 'forest' | 'mountain';
type Leaves = 'spines' | 'pads' | 'huge' | 'fuzzy';
type Stem = 'fat' | 'bendy' | 'climber' | 'cushion';

const PLACES: { id: Place; name: string; about: string; leaves: Leaves; stem: Stem; win: string; leafHint: string; stemHint: string }[] = [
  { id: 'desert', name: 'Desert', about: 'Hot, bright and dry. It may not rain for months, and thirsty animals want a drink.', leaves: 'spines', stem: 'fat', win: 'You built a cactus! The fat stem stores water and makes the food. The spines guard it.', leafHint: 'Those leaves would lose too much water here.', stemHint: 'Where will this plant keep water for the dry months?' },
  { id: 'pond', name: 'Pond', about: 'Lots of water, but it is dark at the bottom and the mud has hardly any air.', leaves: 'pads', stem: 'bendy', win: 'You built a water lily! The pads float in the sun, and air travels down the stem to the roots.', leafHint: 'These leaves need to sit on top of the water to catch the sun.', stemHint: 'The stem has to reach the top, sway with the water and carry air down.' },
  { id: 'forest', name: 'Rainforest', about: 'It rains most days. Tall trees block the sun, so the ground is dim.', leaves: 'huge', stem: 'climber', win: 'You built a jungle climber! Big leaves catch dim light, and pointed tips drip the rain away.', leafHint: 'It is dim and very wet. These leaves need to catch more light and shed the rain.', stemHint: 'The light is high up. How could it get there by using a tree?' },
  { id: 'mountain', name: 'Snowy mountain', about: 'Freezing wind, thin soil and a very short summer.', leaves: 'fuzzy', stem: 'cushion', win: 'You built a cushion plant! Hugging the ground keeps it out of the wind, and fuzz holds in warmth.', leafHint: 'These leaves would freeze or tear in the icy wind.', stemHint: 'Tall plants get battered here. How could it hide from the wind?' },
];
const LEAVES: { id: Leaves; name: string }[] = [{ id: 'spines', name: 'Sharp spines' }, { id: 'pads', name: 'Floating pads' }, { id: 'huge', name: 'Huge with drip tips' }, { id: 'fuzzy', name: 'Small and fuzzy' }];
const STEMS: { id: Stem; name: string }[] = [{ id: 'fat', name: 'Fat and juicy' }, { id: 'bendy', name: 'Long, bendy, airy' }, { id: 'climber', name: 'Climbing' }, { id: 'cushion', name: 'Low cushion' }];

/** Where leaves join each stem: x, y, angle. */
const JOINTS: Record<Stem, [number, number, number][]> = {
  fat: [[180, 128, -90], [208, 160, -20], [152, 160, 200], [208, 200, -10], [152, 200, 190]],
  bendy: [[176, 136, -90], [184, 136, -10], [172, 136, 190], [186, 188, -20], [170, 214, 200]],
  climber: [[196, 62, -30], [166, 98, 200], [196, 138, -20], [166, 176, 196], [196, 214, -16]],
  cushion: [[180, 214, -90], [212, 222, -40], [148, 222, 220], [232, 236, -15], [128, 236, 195]],
};

function StemArt({ stem }: { stem: Stem }) {
  if (stem === 'fat') return <><rect x="150" y="122" width="60" height="136" rx="30" className="fill-leaf" /><path d="M166 140V250M180 134V250M194 140V250" className="stroke-leaf-deep" strokeWidth="2.5" strokeLinecap="round" /></>;
  if (stem === 'bendy') return <><path d="M180 262Q152 230 176 200T178 136" className="fill-none stroke-leaf" strokeWidth="10" strokeLinecap="round" /><path d="M180 262Q152 230 176 200T178 136" className="fill-none stroke-glass" strokeWidth="3.5" strokeDasharray="1 9" strokeLinecap="round" /></>;
  if (stem === 'climber') return <><rect x="166" y="0" width="30" height="262" className="fill-clay-deep" /><path d="M174 10V250M186 30V230" className="stroke-soil-deep" strokeWidth="2" /><path d="M180 262Q206 236 196 214Q160 196 166 176Q204 160 196 138Q158 118 166 98Q204 84 196 62" className="fill-none stroke-leaf" strokeWidth="8" strokeLinecap="round" /></>;
  return <><path d="M112 258Q116 210 180 208T248 258Z" className="fill-leaf" /><path d="M140 240q8-14 18-14M176 226q12-6 22 2M206 244q10-8 18 0" className="fill-none stroke-leaf-deep" strokeWidth="2.5" strokeLinecap="round" /></>;
}
function LeavesArt({ leaves, stem }: { leaves: Leaves; stem: Stem }) {
  return JOINTS[stem].map(([x, y, angle], i) => {
    if (leaves === 'spines') return <g key={i} transform={`translate(${x} ${y})`}>{[-36, -12, 12, 36].map((a) => <path key={a} d="M0 0L20 0" transform={`rotate(${angle + a})`} className="stroke-outline" strokeWidth="2.2" strokeLinecap="round" />)}</g>;
    if (leaves === 'pads') {
      const right = Math.cos((angle * Math.PI) / 180) >= 0;
      return <g key={i} transform={`translate(${x + (i === 0 ? 0 : right ? 36 : -36)} ${y})`}><ellipse rx="38" ry="10" className="fill-leaf stroke-leaf-deep" strokeWidth="2" /><path d="M0 0L34 5" className="stroke-leaf-deep" strokeWidth="2" /></g>;
    }
    if (leaves === 'huge') return <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}><path d="M0 0C14-34 58-34 78-8Q88 2 100 4Q84 10 74 14C54 34 14 28 0 0Z" className="fill-leaf stroke-leaf-deep" strokeWidth="2" /><path d="M0 0Q46-4 92 4M24-3l8-16M44-3l10-16M28-2l10 16M50-1l8 14" className="fill-none stroke-leaf-deep" strokeWidth="2" strokeLinecap="round" /></g>;
    return <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}><ellipse cx="13" rx="15" ry="9" className="fill-leaf-soft stroke-glass" strokeWidth="4" strokeDasharray="1.5 3" /><ellipse cx="13" rx="12" ry="6.5" className="fill-leaf-soft" /></g>;
  });
}
function PlaceArt({ place }: { place: Place }) {
  if (place === 'desert') return <><rect width="360" height="300" className="fill-air" /><Sun x={300} y={50} r={24} /><path d="M0 214Q80 176 170 210T360 190V300H0Z" className="fill-sand" /><path d="M0 252Q120 236 240 254T360 246V300H0Z" className="fill-clay" /></>;
  if (place === 'pond') return <><rect width="360" height="300" className="fill-air" /><Sun x={300} y={44} r={18} /><rect y="136" width="360" height="164" className="fill-water-soft" /><rect y="196" width="360" height="104" className="fill-water" opacity="0.45" /><path d="M0 258Q120 246 240 260T360 254V300H0Z" className="fill-soil-deep" /></>;
  if (place === 'forest') return <><rect width="360" height="300" className="fill-leaf-soft" />{[30, 94, 268, 330].map((x) => <rect key={x} x={x - 10} width="20" height="270" className="fill-leaf-deep" opacity="0.4" />)}<path d="M0 0H360V34Q330 60 300 36T240 40T170 34T110 42T50 36T0 40Z" className="fill-leaf-deep" />{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${(i * 61) % 356} ${62 + ((i * 43) % 160)}l-3 14`} className="stroke-water" strokeWidth="2.5" strokeLinecap="round" />)}<path d="M0 258Q120 246 240 260T360 252V300H0Z" className="fill-soil" /></>;
  return <><rect width="360" height="300" className="fill-air" /><path d="M-10 220L80 70L150 180L230 50L370 220V300H-10Z" className="fill-stone" /><path d="M80 70L52 116L74 108L88 122L108 114ZM230 50L196 104L222 94L240 112L272 100Z" className="fill-snow" /><path d="M0 250Q120 232 240 252T360 244V300H0Z" className="fill-snow" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={((i * 137 + i * i * 23) % 352) + 4} cy={(i * 89 + i * i * 31) % 230} r="3" className="fill-snow" />)}</>;
}

export function BuilderLab(props: LabProps) {
  const [at, setAt] = useState<Place>('desert');
  const [leaves, setLeaves] = useState<Leaves>('huge');
  const [stem, setStem] = useState<Stem>('bendy');
  const [checked, setChecked] = useState(false);
  const [built, setBuilt] = useState<Place[]>([]);
  const place = PLACES.find((p) => p.id === at)!;
  const leafOk = leaves === place.leaves;
  const stemOk = stem === place.stem;
  const alive = checked && leafOk && stemOk;
  const choose = (change: () => void) => { change(); setChecked(false); };
  const check = () => {
    setChecked(true);
    if (leafOk && stemOk && !built.includes(at)) setBuilt([...built, at]);
  };
  const next = PLACES.find((p) => p.id !== at && !built.includes(p.id));

  let text = place.about;
  if (alive) text = place.win;
  else if (checked) text = [leafOk ? 'Good leaves!' : place.leafHint, stemOk ? 'Good stem!' : place.stemHint].join(' ');

  return (
    <LabFrame
      {...props}
      title="Plant builder"
      mission="Every place on Earth is hard for plants in its own way. Build one that can live in each of these four."
      found={built.length === PLACES.length}
      facts={[
        'Plants have features that suit the place they live. These are called adaptations.',
        'They were not chosen by the plant. Over many, many generations, the ones that suited the place left more seeds.',
        'Cactus spines are leaves that changed. The green stem took over making food.',
        'That is why a cactus would struggle in a pond, and a water lily in a desert.',
      ]}
      question={{ id: 'build', ask: 'Why does a cactus have a fat stem?', options: ['To store water', 'To look scary', 'To catch the wind'], why: 'When it does rain, the stem swells up with water that lasts through the dry months.' }}
      scene={
        <svg viewBox="0 0 360 300" className="block h-auto w-full" role="img" aria-label={`A plant with ${LEAVES.find((l) => l.id === leaves)!.name.toLowerCase()} leaves and a ${STEMS.find((s) => s.id === stem)!.name.toLowerCase()} stem in the ${place.name.toLowerCase()}`}>
          <PlaceArt place={at} />
          <StemArt stem={stem} />
          <LeavesArt leaves={leaves} stem={stem} />
        </svg>
      }
    >
      <Pick pairs label={`Place (${built.length} of ${PLACES.length} built)`} value={at} options={PLACES.map((p) => ({ id: p.id, name: built.includes(p.id) ? `${p.name} ✓` : p.name }))} onPick={(id) => choose(() => setAt(id))} />
      <Report tone={alive ? 'good' : checked ? 'oops' : 'plain'}>{text}</Report>
      <Pick pairs label="Leaves" value={leaves} options={LEAVES} onPick={(id) => choose(() => setLeaves(id))} />
      <Pick pairs label="Stem" value={stem} options={STEMS} onPick={(id) => choose(() => setStem(id))} />
      <div className="flex flex-wrap gap-2">
        {alive && next ? <Button onClick={() => choose(() => setAt(next.id))}>Go to the {next.name.toLowerCase()}</Button> : <Button onClick={check} disabled={alive}>Test my plant</Button>}
      </div>
    </LabFrame>
  );
}
