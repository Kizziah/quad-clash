import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { GameService } from '../../../core/services/game.service';
import { AiService } from '../../../core/services/ai.service';
import { CollectionService } from '../../../core/services/collection.service';
import { CardService } from '../../../core/services/card.service';
import { Difficulty } from '../../../core/models/game-state.model';
import { GameBoardComponent } from '../game-board/game-board.component';
import { HandComponent } from '../hand/hand.component';
import { CardComponent } from '../card/card.component';
import { Card } from '../../../core/models/card.model';

@Component({
  selector: 'app-game-page',
  standalone: true,
  imports: [CommonModule, GameBoardComponent, HandComponent, CardComponent],
  template: `
    <div class="game-page" id="main-content">
      <!-- HUD -->
      <div class="game-page__hud">
        <button class="btn btn--ghost" (click)="goHome()">
          <span aria-hidden="true">◀</span> QUIT
        </button>
        <div class="game-page__status" role="status" aria-live="polite" aria-atomic="true">{{ statusMessage() }}</div>
        <div class="game-page__diff" role="group" aria-label="AI difficulty">
          <span class="game-page__diff-label">AI:</span>
          <button
            *ngFor="let d of difficulties"
            class="btn btn--diff"
            [class.btn--diff-active]="difficulty() === d"
            [attr.aria-pressed]="difficulty() === d"
            (click)="difficulty.set(d)"
          >{{ d.toUpperCase() }}</button>
        </div>
      </div>

      <!-- Arena -->
      <main class="game-page__arena" aria-label="Game arena">
        <!-- Opponent hand -->
        <app-hand
          [cards]="state().opponentHand"
          owner="opponent"
        />

        <!-- Board -->
        <app-game-board
          [board]="state().board"
          [canPlace]="state().phase === 'select-cell'"
          [playerScore]="state().playerScore"
          [opponentScore]="state().opponentScore"
          (cellClick)="onCellClick($event)"
        />

        <!-- Player hand -->
        <app-hand
          [cards]="state().playerHand"
          owner="player"
          [selectedIndex]="state().selectedCardIndex"
          [isPlayerTurn]="state().phase === 'select-card'"
          (cardSelected)="onCardSelected($event)"
        />
      </main>

      <!-- Deselect hint -->
      <div class="game-page__hint" aria-live="polite" *ngIf="state().phase === 'select-cell'">
        Click a board cell to place — or
        <button class="btn btn--ghost btn--sm" (click)="gameService.deselectCard()">DESELECT</button>
      </div>

      <!-- Game Over Modal -->
      <div class="modal-backdrop" *ngIf="state().phase === 'game-over'" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal">
          <div class="modal__title" id="modal-title"
               [class.modal__title--win]="state().winner === 'player'"
               [class.modal__title--lose]="state().winner === 'opponent'">
            <span class="sr-only">Game result: </span>{{ resultLabel() }}
          </div>

          <div class="modal__scores" aria-label="Final scores">
            <span class="modal__score modal__score--player">
              <span class="sr-only">Your score: </span>{{ state().playerScore }}
            </span>
            <span class="modal__score-sep" aria-hidden="true">vs</span>
            <span class="modal__score modal__score--opponent">
              <span class="sr-only">Opponent score: </span>{{ state().opponentScore }}
            </span>
          </div>

          <!-- Card reward -->
          <div class="modal__reward" *ngIf="state().winner !== 'draw' && rewardCard()">
            <div class="modal__reward-label">
              {{ state().winner === 'player' ? 'YOU WIN A CARD!' : 'YOU LOSE A CARD!' }}
            </div>
            <app-card
              [card]="rewardCard()!"
              [owner]="state().winner === 'player' ? 'player' : 'opponent'"
            />
          </div>

          <div class="modal__actions">
            <button class="btn btn--primary" (click)="startNewGame()" autofocus>PLAY AGAIN</button>
            <button class="btn btn--ghost" (click)="goHome()">MAIN MENU</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./game-page.component.scss'],
})
export class GamePageComponent implements OnInit {
  readonly gameService = inject(GameService);
  private ai = inject(AiService);
  private collection = inject(CollectionService);
  private cardService = inject(CardService);
  private router = inject(Router);

  readonly difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'legend'];
  readonly difficulty = signal<Difficulty>('medium');
  readonly state = this.gameService.state;
  readonly rewardCard = signal<Card | null>(null);

  ngOnInit(): void {
    this.startNewGame();
  }

  startNewGame(): void {
    this.rewardCard.set(null);
    const deckIds = this.collection.getDeck();
    const playerHand = deckIds
      .map(id => this.cardService.getById(id))
      .filter((c): c is Card => !!c);

    const aiMaxLevel = this.difficulty() === 'easy' ? 3
      : this.difficulty() === 'medium' ? 6
      : this.difficulty() === 'hard' ? 10
      : 10; // legend also uses level 10 cards but full minimax AI
    const opponentHand = this.cardService.buildAiHand(aiMaxLevel);

    this.gameService.initGame(playerHand, opponentHand);
  }

  onCardSelected(index: number): void {
    const s = this.state();
    if (s.phase === 'select-card') {
      this.gameService.selectCard(index);
    } else if (s.phase === 'select-cell' && s.selectedCardIndex === index) {
      this.gameService.deselectCard();
    } else if (s.phase === 'select-cell') {
      this.gameService.deselectCard();
      setTimeout(() => this.gameService.selectCard(index), 50);
    }
  }

  onCellClick(cell: { row: number; col: number }): void {
    this.gameService.placeCard(cell.row, cell.col);
    const s = this.state();
    if (s.phase === 'game-over') {
      this.handleGameOver();
      return;
    }
    if (s.phase === 'ai-thinking') {
      const delay = this.difficulty() === 'legend' ? 1200 : 700;
      setTimeout(() => this.runAiTurn(), delay);
    }
  }

  private runAiTurn(): void {
    const move = this.ai.computeMove(this.difficulty());
    this.gameService.placeCardAs(move.cardIndex, move.row, move.col, 'opponent');
    const s = this.state();
    if (s.phase === 'game-over') {
      this.handleGameOver();
    }
  }

  private handleGameOver(): void {
    const s = this.state();
    if (s.winner === 'player') {
      // Player wins a random card from opponent hand (pick best remaining)
      const aiCards = [...s.opponentHand];
      const card = aiCards.sort((a, b) => b.level - a.level)[0];
      if (card) {
        this.rewardCard.set(card);
        this.collection.recordWin(card.id);
      } else {
        this.collection.recordWin(0);
      }
    } else if (s.winner === 'opponent') {
      const playerCards = [...s.playerHand];
      const card = playerCards.sort((a, b) => b.level - a.level)[0];
      if (card) {
        this.rewardCard.set(card);
        this.collection.recordLoss(card.id);
      } else {
        this.collection.recordLoss(0);
      }
    } else {
      this.collection.recordDraw();
    }
  }

  statusMessage(): string {
    const s = this.state();
    if (s.phase === 'game-over') return 'GAME OVER';
    if (s.phase === 'ai-thinking') return 'OPPONENT THINKING...';
    if (s.phase === 'select-cell') return 'SELECT A CELL';
    return 'SELECT A CARD';
  }

  resultLabel(): string {
    const w = this.state().winner;
    if (w === 'player') return 'YOU WIN!';
    if (w === 'opponent') return 'YOU LOSE';
    return 'DRAW';
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
