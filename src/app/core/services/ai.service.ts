import { Injectable } from '@angular/core';
import { GameService } from './game.service';
import { Difficulty, BoardCell } from '../models/game-state.model';
import { Card } from '../models/card.model';
import { PlayerOwner } from '../models/player.model';

interface Move { cardIndex: number; row: number; col: number; score: number; }

@Injectable({ providedIn: 'root' })
export class AiService {
  constructor(private game: GameService) {}

  computeMove(difficulty: Difficulty): Move {
    const state = this.game.state();
    const hand = state.opponentHand;
    const emptyCells = this.game.getEmptyCells();

    if (difficulty === 'easy') return this.randomMove(hand, emptyCells);
    if (difficulty === 'medium') return this.greedyMove(hand, emptyCells, state.board);
    if (difficulty === 'hard') return this.hardMove(hand, emptyCells, state.board);
    // Legend: full 3-ply minimax
    return this.minimaxMove(hand, state.playerHand, emptyCells, state.board);
  }

  private randomMove(hand: Card[], emptyCells: { row: number; col: number }[]): Move {
    const cardIndex = Math.floor(Math.random() * hand.length);
    const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    return { cardIndex, row: cell.row, col: cell.col, score: 0 };
  }

  private greedyMove(hand: Card[], emptyCells: { row: number; col: number }[], board: BoardCell[][]): Move {
    let best: Move = { cardIndex: 0, row: emptyCells[0].row, col: emptyCells[0].col, score: -Infinity };
    for (let ci = 0; ci < hand.length; ci++) {
      for (const { row, col } of emptyCells) {
        const gain = this.game.simulateFlipGain(board, hand[ci], row, col, 'opponent');
        if (gain > best.score) best = { cardIndex: ci, row, col, score: gain };
      }
    }
    return best;
  }

  private hardMove(hand: Card[], emptyCells: { row: number; col: number }[], board: BoardCell[][]): Move {
    let best: Move = { cardIndex: 0, row: emptyCells[0].row, col: emptyCells[0].col, score: -Infinity };
    for (let ci = 0; ci < hand.length; ci++) {
      for (const { row, col } of emptyCells) {
        const myGain = this.game.simulateFlipGain(board, hand[ci], row, col, 'opponent');
        const simBoard = board.map(r => r.map(c => ({ ...c })));
        simBoard[row][col] = { card: hand[ci], owner: 'opponent' };
        const remaining = emptyCells.filter(c => !(c.row === row && c.col === col));
        const state = this.game.state();
        let bestPlayerGain = 0;
        for (const pc of remaining) {
          for (const playerCard of state.playerHand) {
            const pg = this.game.simulateFlipGain(simBoard, playerCard, pc.row, pc.col, 'player');
            if (pg > bestPlayerGain) bestPlayerGain = pg;
          }
        }
        const net = myGain - bestPlayerGain;
        if (net > best.score) best = { cardIndex: ci, row, col, score: net };
      }
    }
    return best;
  }

  /** 3-ply minimax: maximise opponent score, minimise player's best response, then opponent's final move */
  private minimaxMove(opHand: Card[], playerHand: Card[], emptyCells: { row: number; col: number }[], board: BoardCell[][]): Move {
    let best: Move = { cardIndex: 0, row: emptyCells[0].row, col: emptyCells[0].col, score: -Infinity };

    for (let ci = 0; ci < opHand.length; ci++) {
      for (const { row, col } of emptyCells) {
        // Ply 1: opponent places
        const b1 = this.applyMove(board, opHand[ci], row, col, 'opponent');
        const cells1 = emptyCells.filter(c => !(c.row === row && c.col === col));

        // Ply 2: player's best response
        let worstForOp = Infinity;
        for (const pc of cells1) {
          for (const pCard of playerHand) {
            const b2 = this.applyMove(b1, pCard, pc.row, pc.col, 'player');
            const cells2 = cells1.filter(c => !(c.row === pc.row && c.col === pc.col));

            // Ply 3: opponent's best follow-up
            let bestFollowup = -Infinity;
            if (cells2.length === 0) {
              bestFollowup = this.scoreBoard(b2, 'opponent');
            } else {
              const remainingHand = opHand.filter((_, i) => i !== ci);
              for (const fc of cells2) {
                for (const fCard of remainingHand) {
                  const b3 = this.applyMove(b2, fCard, fc.row, fc.col, 'opponent');
                  const s = this.scoreBoard(b3, 'opponent');
                  if (s > bestFollowup) bestFollowup = s;
                }
              }
              if (remainingHand.length === 0) bestFollowup = this.scoreBoard(b2, 'opponent');
            }
            if (bestFollowup < worstForOp) worstForOp = bestFollowup;
          }
        }
        if (cells1.length === 0) worstForOp = this.scoreBoard(b1, 'opponent');

        if (worstForOp > best.score) best = { cardIndex: ci, row, col, score: worstForOp };
      }
    }
    return best;
  }

  private applyMove(board: BoardCell[][], card: Card, row: number, col: number, owner: PlayerOwner): BoardCell[][] {
    const b = board.map(r => r.map(c => ({ ...c })));
    b[row][col] = { card, owner };
    return this.game.simulateBoard(b, row, col, owner);
  }

  private scoreBoard(board: BoardCell[][], owner: PlayerOwner): number {
    return board.flat().filter(c => c.owner === owner).length;
  }
}
