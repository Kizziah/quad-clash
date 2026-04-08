export type CardElement =
  | 'none'
  | 'fire'
  | 'ice'
  | 'thunder'
  | 'earth'
  | 'poison'
  | 'wind'
  | 'water'
  | 'holy'
  | 'dragon'
  | 'ghost'
  | 'ogre'
  | 'goblin'
  | 'undead'
  | 'zombie'
  | 'vampire'
  | 'troll'
  | 'alien';

export interface CardValues {
  top: number;    // 1–10
  right: number;
  bottom: number;
  left: number;
}

export interface Card {
  id: number;
  name: string;
  level: number;  // 1–10
  element: CardElement;
  art: string;    // emoji used as card artwork
  values: CardValues;
}
