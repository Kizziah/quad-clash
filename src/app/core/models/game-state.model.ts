import { Card } from './card.model';
import { PlayerOwner } from './player.model';

export interface BoardCell {
  card: Card | null;
  owner: PlayerOwner | null;
}

export type GamePhase = 'select-card' | 'select-cell' | 'ai-thinking' | 'game-over';

export interface GameState {
  board: BoardCell[][];           // 3x3
  playerHand: Card[];
  opponentHand: Card[];
  playerScore: number;
  opponentScore: number;
  currentTurn: PlayerOwner;
  phase: GamePhase;
  selectedCardIndex: number | null;
  winner: PlayerOwner | 'draw' | null;
}

export type Difficulty = 'easy' | 'medium' | 'hard' | 'legend';
