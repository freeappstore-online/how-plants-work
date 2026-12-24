export interface Experiment { id: string; name: string; time: string; need: string[]; steps: string[]; look: string; why: string; care?: string }
export const EXPERIMENTS: Experiment[] = [
  {
    id: 'jar', name: 'Bean in a jar', time: 'About a week',
    need: ['A clear jar', 'Kitchen paper', 'A dried bean from a seed packet', 'Water'],
    steps: ['Roll up damp kitchen paper and put it inside the jar.', 'Push the bean between the paper and the glass, so you can see it.', 'Keep the paper damp, but do not flood the jar.', 'Draw what you see every day.'],
    look: 'Which comes out first, the root or the shoot? Turn the jar on its side for two days. Which way do they grow now?',
    why: 'The root comes first to find water. Roots sense which way is down and shoots grow the other way.',
    care: 'Do not eat the bean. Some dried beans make people ill when raw. Wash your hands afterwards.',
  },
  {
    id: 'celery', name: 'Rainbow celery', time: 'One day',
    need: ['A celery stick with leaves', 'A glass of water', 'Food colouring', 'A grown-up with a knife'],
    steps: ['Ask a grown-up to cut a slice off the bottom of the celery.', 'Stir lots of food colouring into the water.', 'Stand the celery in it and leave it overnight.', 'Ask the grown-up to cut across the stick.'],
    look: 'Can you see coloured dots in the cut end? Did the colour reach the leaves?',
    why: 'The dots are xylem tubes. Water leaving the leaves pulled the coloured water up.',
    care: 'Food colouring stains clothes and fingers. Let a grown-up do the cutting.',
  },
  {
    id: 'bubbles', name: 'Leaf bubbles', time: 'One hour',
    need: ['A fresh green leaf', 'A clear bowl of water', 'A small stone', 'A sunny spot'],
    steps: ['Pick one leaf, after asking if you may.', 'Put it under the water and hold it down with the stone.', 'Leave the bowl in bright light for an hour.', 'Look closely with a magnifying glass if you have one.'],
    look: 'Are there tiny silver bubbles on the leaf? Try another bowl in a dark cupboard. Does that leaf have as many?',
    why: 'In the light, the leaf keeps making sugar and lets out oxygen, which shows up as bubbles. Some bubbles are just air from the water, so compare the two bowls.',
    care: 'Ask a grown-up which leaves are safe to touch. Never use a magnifying glass to look at the sun, and do not leave it in sunlight.',
  },
  {
    id: 'maze', name: 'Shoebox maze', time: 'Two weeks',
    need: ['A shoebox with a lid', 'Two pieces of card', 'A bean seedling in a small pot', 'Tape and a grown-up with scissors'],
    steps: ['Ask a grown-up to cut a hole in one end of the box.', 'Tape in two card walls, each with a gap on a different side.', 'Stand the box up, put the plant at the bottom and close the lid.', 'Open it every two days to add a little water, then close it again.'],
    look: 'How does the bean get past the walls? What colour is the stem?',
    why: 'The shoot bends towards the light from the hole. It may look pale, because leaves need light to turn fully green.',
    care: 'Let a grown-up do the cutting.',
  },
  {
    id: 'carrot', name: 'Carrot top jungle', time: 'About a week',
    need: ['The top end of a carrot', 'A saucer', 'Water', 'A bright windowsill'],
    steps: ['Ask a grown-up to cut off the top of a carrot, as thick as your thumb.', 'Stand it on the saucer, cut side down.', 'Add a little water, just enough to wet the bottom.', 'Change the water every day.'],
    look: 'How long until you see green? Do you get a new carrot, or only leaves?',
    why: 'A carrot is a root full of stored food. The top uses that food to grow new leaves, but it cannot make a new carrot.',
    care: 'Let a grown-up do the cutting. This one is for looking at, not for eating.',
  },
];
