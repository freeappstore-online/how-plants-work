import type { ComponentType } from 'react';
import { BuilderLab } from '../labs/BuilderLab';
import { LeafLab } from '../labs/LeafLab';
import { LightLab } from '../labs/LightLab';
import { PollenLab } from '../labs/PollenLab';
import { RootLab } from '../labs/RootLab';
import { SeedLab } from '../labs/SeedLab';
import { StemLab } from '../labs/StemLab';
import { TravelLab } from '../labs/TravelLab';
import type { LabProps } from '../labs/types';

export interface Lab {
  id: string;
  name: string;
  /** One word for the part of the plant, small enough to sit on the picture. */
  part: string;
  about: string;
  /** Where its button sits on the big plant picture, in picture units. */
  spot: { x: number; y: number };
  Screen: ComponentType<LabProps>;
}

export const LABS: Lab[] = [
  { id: 'seed', name: 'Wake the seed', part: 'Seed', about: 'What makes a sleeping seed sprout?', spot: { x: 62, y: 372 }, Screen: SeedLab },
  { id: 'roots', name: 'Root explorer', part: 'Roots', about: 'Dig past stones to find water.', spot: { x: 218, y: 404 }, Screen: RootLab },
  { id: 'stem', name: 'Water lift', part: 'Stem', about: 'How does water climb with no pump?', spot: { x: 204, y: 190 }, Screen: StemLab },
  { id: 'leaf', name: 'Sugar factory', part: 'Leaf', about: 'Make food from light, water and air.', spot: { x: 84, y: 248 }, Screen: LeafLab },
  { id: 'light', name: 'Chase the light', part: 'Light', about: 'Steer a bean through a box.', spot: { x: 58, y: 62 }, Screen: LightLab },
  { id: 'pollen', name: 'Pollen delivery', part: 'Flower', about: 'Fly a bee between flowers.', spot: { x: 180, y: 106 }, Screen: PollenLab },
  { id: 'travel', name: 'Seed travel', part: 'Travel', about: 'Float, stick, sail or pop?', spot: { x: 300, y: 92 }, Screen: TravelLab },
  { id: 'builder', name: 'Plant builder', part: 'Places', about: 'Make plants for wild places.', spot: { x: 300, y: 262 }, Screen: BuilderLab },
];
