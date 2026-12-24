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
  about: string;
  /** Where its button sits on the big plant picture, in picture units. */
  spot: { x: number; y: number };
  Screen: ComponentType<LabProps>;
}

export const LABS: Lab[] = [
  { id: 'seed', name: 'Wake the seed', about: 'What makes a sleeping seed sprout?', spot: { x: 62, y: 372 }, Screen: SeedLab },
  { id: 'roots', name: 'Root explorer', about: 'Dig past stones to find water.', spot: { x: 214, y: 404 }, Screen: RootLab },
  { id: 'stem', name: 'Water lift', about: 'How does water climb with no pump?', spot: { x: 188, y: 250 }, Screen: StemLab },
  { id: 'leaf', name: 'Sugar factory', about: 'Make food from light, water and air.', spot: { x: 96, y: 224 }, Screen: LeafLab },
  { id: 'light', name: 'Chase the light', about: 'Steer a bean through a box.', spot: { x: 58, y: 62 }, Screen: LightLab },
  { id: 'pollen', name: 'Pollen delivery', about: 'Fly a bee between flowers.', spot: { x: 180, y: 106 }, Screen: PollenLab },
  { id: 'travel', name: 'Seed travel', about: 'Float, stick, sail or pop?', spot: { x: 296, y: 92 }, Screen: TravelLab },
  { id: 'builder', name: 'Plant builder', about: 'Make plants for wild places.', spot: { x: 306, y: 270 }, Screen: BuilderLab },
];
