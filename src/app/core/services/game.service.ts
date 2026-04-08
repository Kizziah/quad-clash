import { Injectable, signal, computed } from '@angular/core';
import { Card } from '../models/card.model';
import { BoardCell, GameState, GamePhase, Difficulty } from '../models/game-state.model';
import { PlayerOwner } from '../models/player.model';

function emptyBoard(): BoardCell[][] {
  return Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => ({ card: null, owner: null }))
  );
}

@Injectable({ providedIn: 'root' })
export class GameService {
  private _state = signal<GameState>({
    board: emptyBoard(),
    playerHand: [],
    opponentHand: [],
    playerScore: 5,
    opponentScore: 5,
    currentTurn: 'player',
    phase: 'select-card',
    selectedCardIndex: null,
    winner: null,
  });

  readonly state = this._state.asReadonly();

  readonly isPlayerTurn = computed(() => this._state().currentTurn === 'player');
  readonly isGameOver = computed(() => this._state().phase === 'game-over');

  initGame(playerHand: Card[], opponentHand: Card[]): void {
    this._state.set({
      board: emptyBoard(),
      playerHand: [...playerHand],
      opponentHand: [...opponentHand],
      playerScore: 5,
      opponentScore: 5,
      currentTurn: 'player',
      phase: 'select-card',
      selectedCardIndex: null,
      winner: null,
    });
  }

  selectCard(index: number): void {
    const s = this._state();
    if (s.phase !== 'select-card' || s.currentTurn !== 'player') return;
    this._state.set({ ...s, selectedCardIndex: index, phase: 'select-cell' });
  }

  deselectCard(): void {
    const s = this._state();
    if (s.phase !== 'select-cell') return;
    this._state.set({ ...s, selectedCardIndex: null, phase: 'select-card' });
  }

  placeCard(row: number, col: number): void {
    const s = this._state();
    if (s.phase !== 'select-cell' || s.selectedCardIndex === null) return;
    if (s.board[row][col].card !== null) return;

    const card = s.currentTurn === 'player'
      ? s.playerHand[s.selectedCardIndex]
      : s.opponentHand[s.selectedCardIndex];

    const newBoard = s.board.map(r => r.map(c => ({ ...c })));
    newBoard[row][col] = { card, owner: s.currentTurn };

    const flippedBoard = this.applyFlips(newBoard, row, col, s.currentTurn);
    const { playerScore, opponentScore } = this.countScores(flippedBoard);

    const newPlayerHand = s.currentTurn === 'player'
      ? s.playerHand.filter((_, i) => i !== s.selectedCardIndex)
      : s.playerHand;
    const newOpponentHand = s.currentTurn === 'opponent'
      ? s.opponentHand.filter((_, i) => i !== s.selectedCardIndex)
      : s.opponentHand;

    const totalPlaced = flippedBoard.flat().filter(c => c.card !== null).length;
    const isLast = totalPlaced === 9;

    let phase: GamePhase = isLast ? 'game-over' : s.currentTurn === 'player' ? 'ai-thinking' : 'select-card';
    const nextTurn: PlayerOwner = s.currentTurn === 'player' ? 'opponent' : 'player';

    const winner = isLast ? this.determineWinner(playerScore, opponentScore) : null;

    this._state.set({
      ...s,
      board: flippedBoard,
      playerHand: newPlayerHand,
      opponentHand: newOpponentHand,
      playerScore,
      opponentScore,
      currentTurn: nextTurn,
      phase,
      selectedCardIndex: null,
      winner,
    });
  }

  /** Used by AI to place a card directly */
  placeCardAs(cardIndex: number, row: number, col: number, owner: PlayerOwner): void {
    const s = this._state();
    const hand = owner === 'player' ? s.playerHand : s.opponentHand;
    const card = hand[cardIndex];

    const newBoard = s.board.map(r => r.map(c => ({ ...c })));
    newBoard[row][col] = { card, owner };

    const flippedBoard = this.applyFlips(newBoard, row, col, owner);
    const { playerScore, opponentScore } = this.countScores(flippedBoard);

    const newPlayerHand = owner === 'player'
      ? s.playerHand.filter((_, i) => i !== cardIndex)
      : s.playerHand;
    const newOpponentHand = owner === 'opponent'
      ? s.opponentHand.filter((_, i) => i !== cardIndex)
      : s.opponentHand;

    const totalPlaced = flippedBoard.flat().filter(c => c.card !== null).length;
    const isLast = totalPlaced === 9;
    const phase: GamePhase = isLast ? 'game-over' : 'select-card';
    const winner = isLast ? this.determineWinner(playerScore, opponentScore) : null;

    this._state.set({
      ...s,
      board: flippedBoard,
      playerHand: newPlayerHand,
      opponentHand: newOpponentHand,
      playerScore,
      opponentScore,
      currentTurn: 'player',
      phase,
      selectedCardIndex: null,
      winner,
    });
  }

  getEmptyCells(): { row: number; col: number }[] {
    const cells: { row: number; col: number }[] = [];
    this._state().board.forEach((row, r) =>
      row.forEach((cell, c) => { if (!cell.card) cells.push({ row: r, col: c }); })
    );
    return cells;
  }

  private applyFlips(board: BoardCell[][], row: number, col: number, owner: PlayerOwner): BoardCell[][] {
    const placed = board[row][col].card!;
    const neighbors = [
      { dr: -1, dc: 0, myVal: placed.values.top,    theirVal: (c: Card) => c.values.bottom },
      { dr: 1,  dc: 0, myVal: placed.values.bottom,  theirVal: (c: Card) => c.values.top },
      { dr: 0,  dc: -1,myVal: placed.values.left,    theirVal: (c: Card) => c.values.right },
      { dr: 0,  dc: 1, myVal: placed.values.right,   theirVal: (c: Card) => c.values.left },
    ];

    for (const { dr, dc, myVal, theirVal } of neighbors) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr > 2 || nc < 0 || nc > 2) continue;
      const neighbor = board[nr][nc];
      if (!neighbor.card || neighbor.owner === owner) continue;
      if (myVal > theirVal(neighbor.card)) {
        board[nr][nc] = { ...neighbor, owner };
      }
    }
    return board;
  }

  private countScores(board: BoardCell[][]): { playerScore: number; opponentScore: number } {
    let playerScore = 0;
    let opponentScore = 0;
    board.flat().forEach(cell => {
      if (cell.owner === 'player') playerScore++;
      else if (cell.owner === 'opponent') opponentScore++;
    });
    return { playerScore, opponentScore };
  }

  private determineWinner(playerScore: number, opponentScore: number): 'player' | 'opponent' | 'draw' {
    if (playerScore > opponentScore) return 'player';
    if (opponentScore > playerScore) return 'opponent';
    return 'draw';
  }

  /** Simulate a placement and return net flip gain for the given owner */
  simulateFlipGain(board: BoardCell[][], card: Card, row: number, col: number, owner: PlayerOwner): number {
    const sim = board.map(r => r.map(c => ({ ...c })));
    sim[row][col] = { card, owner };
    const after = this.applyFlips(sim, row, col, owner);
    let gain = 0;
    after.flat().forEach((cell, i) => {
      const orig = board.flat()[i];
      if (cell.owner === owner && orig.owner !== owner && orig.card) gain++;
    });
    return gain;
  }

  /** Public flip simulation used by the Legend AI minimax */
  simulateBoard(board: BoardCell[][], row: number, col: number, owner: PlayerOwner): BoardCell[][] {
    return this.applyFlips(board.map(r => r.map(c => ({ ...c }))), row, col, owner);
  }
}
