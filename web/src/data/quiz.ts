import type { Question } from '../ui';

/** In every question the first option is the right one. */
export const QUIZ: Question[] = [
  { id: 'q1', ask: 'What does a bean seed not need to start growing?', options: ['Light', 'Water', 'Air'], why: 'It has food packed inside, so light can wait until the leaves open.' },
  { id: 'q2', ask: 'What is it called when a seed wakes up and grows?', options: ['Germination', 'Pollination', 'Hibernation'], why: 'Germination starts when a seed soaks up water.' },
  { id: 'q3', ask: 'Why do some seeds rot in flooded soil?', options: ['They run out of air', 'They get too much sugar', 'The water is too bright'], why: 'Seeds and roots breathe, and flooded soil has very little air.' },
  { id: 'q4', ask: 'Which of these is a job for roots?', options: ['Drinking water', 'Making pollen', 'Catching light'], why: 'Roots drink water and minerals, and hold the plant still.' },
  { id: 'q5', ask: 'What are root hairs for?', options: ['Taking in more water', 'Keeping roots warm', 'Tickling worms'], why: 'Lots of tiny hairs touch lots of soil, so the root can drink more.' },
  { id: 'q6', ask: 'When you eat a carrot, which part of the plant is it?', options: ['The root', 'The fruit', 'The flower'], why: 'A carrot is a fat root that stores food for the plant.' },
  { id: 'q7', ask: 'Water travels up a plant inside tiny tubes. What are they called?', options: ['Xylem', 'Veggies', 'Pollen'], why: 'Xylem tubes run from the roots, up the stem and into the leaves.' },
  { id: 'q8', ask: 'When does water climb a plant fastest?', options: ['On a warm, dry, breezy day', 'On a cold, damp night', 'On a still, foggy morning'], why: 'Warm, dry, moving air takes water out of leaves quickly.' },
  { id: 'q9', ask: 'Why does a thirsty plant droop?', options: ['It has no water to keep it stiff', 'It is asleep', 'It is looking for worms'], why: 'Water fills the cells like air in a balloon. With less water, they go floppy.' },
  { id: 'q10', ask: 'Where does a plant’s food come from?', options: ['Its leaves make it', 'It eats soil', 'It drinks it from rain'], why: 'Leaves make sugar from water, carbon dioxide and light.' },
  { id: 'q11', ask: 'What makes most leaves green?', options: ['Chlorophyll', 'Green water', 'Tiny frogs'], why: 'Chlorophyll catches light for making sugar, and it looks green to us.' },
  { id: 'q12', ask: 'Which gas do leaves let out in sunlight?', options: ['Oxygen', 'Helium', 'Smoke'], why: 'Oxygen is left over when leaves make sugar.' },
  { id: 'q13', ask: 'Which three things does a leaf need to make sugar?', options: ['Light, water, carbon dioxide', 'Soil, worms, moonlight', 'Sugar, salt, water'], why: 'If any one is missing, the leaf factory stops.' },
  { id: 'q14', ask: 'A plant in a window leans over. Why?', options: ['It grows towards the light', 'It is tired', 'The pot is broken'], why: 'Turn the pot now and then, and it will grow straighter.' },
  { id: 'q15', ask: 'You tip a seedling on its side. Which way will its root grow?', options: ['Down', 'Up', 'Towards the lamp'], why: 'Root tips can sense which way is down.' },
  { id: 'q16', ask: 'What does a bee carry from flower to flower?', options: ['Pollen', 'Petals', 'Seeds'], why: 'The dust sticks to its fuzzy body while it drinks nectar.' },
  { id: 'q17', ask: 'Pollen from a rose lands on a daisy. What happens?', options: ['No seeds are made', 'A blue rose grows', 'The daisy turns pink'], why: 'Pollen only works on the same kind of plant, or a very close relative.' },
  { id: 'q18', ask: 'Grass flowers are small and plain. Who carries their pollen?', options: ['The wind', 'Bees', 'Bats'], why: 'The wind does not need colours or nectar to help out.' },
  { id: 'q19', ask: 'What is inside an apple that could become a new tree?', options: ['Its seeds', 'Its juice', 'Its skin'], why: 'The sweet part gets animals to carry the seeds away.' },
  { id: 'q20', ask: 'A seed has tiny hooks. How does it travel?', options: ['Stuck to animal fur', 'On the sea', 'On the wind'], why: 'Burdock and goosegrass grab onto fur and socks.' },
  { id: 'q21', ask: 'Why is it good for a seed to land far from its parent?', options: ['It gets its own light and water', 'It likes to see the world', 'Parents eat seeds'], why: 'Right under a big plant it is shady and crowded.' },
  { id: 'q22', ask: 'What are cactus spines?', options: ['Changed leaves', 'Broken roots', 'Dry flowers'], why: 'Spines lose hardly any water, and they guard the juicy stem.' },
  { id: 'q23', ask: 'Why do some rainforest leaves have pointed tips?', options: ['Rain drips off them', 'To poke monkeys', 'To catch bees'], why: 'Dry leaves catch light better and grow less mould.' },
  { id: 'q24', ask: 'Which plant makes spores instead of seeds?', options: ['A fern', 'A sunflower', 'A bean'], why: 'Look for brown dots under fern leaves. That is where the spores are.' },
];
export const ROUND = 6;
/** Missed questions come back first, then the ones not seen for longest. */
export function nextRound(missed: string[], round: number): Question[] {
  const again = QUIZ.filter((q) => missed.includes(q.id)).slice(0, 3);
  const rest = QUIZ.filter((q) => !again.includes(q));
  const start = (round * ROUND) % rest.length;
  return [...again, ...rest.slice(start), ...rest.slice(0, start)].slice(0, ROUND);
}
