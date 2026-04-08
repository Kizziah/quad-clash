import { Card } from './card.model';

export type PlayerOwner = 'player' | 'opponent';

export interface Player {
  owner: PlayerOwner;
  hand: Card[];
  score: number;
}
