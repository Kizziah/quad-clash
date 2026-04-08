import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BoardCell } from '../../../core/models/game-state.model';
import { CardComponent } from '../card/card.component';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CommonModule, CardComponent],
  template: `
    <div class="board">
      <div class="board__score-row" role="status" aria-live="polite"
           [attr.aria-label]="'Score: You ' + playerScore + ', Opponent ' + opponentScore">
        <span class="board__score board__score--player" aria-hidden="true">{{ playerScore }}</span>
        <span class="board__title" aria-hidden="true">QUAD CLASH</span>
        <span class="board__score board__score--opponent" aria-hidden="true">{{ opponentScore }}</span>
      </div>
      <div class="board__grid" role="grid" aria-label="Game board, 3 by 3">
        <ng-container *ngFor="let row of board; let r = index">
          <div
            *ngFor="let cell of row; let c = index"
            class="board__cell"
            role="gridcell"
            [class.board__cell--empty]="!cell.card"
            [class.board__cell--placeable]="!cell.card && canPlace"
            [attr.aria-label]="cellLabel(r, c, cell)"
            [attr.tabindex]="(!cell.card && canPlace) ? 0 : null"
            (click)="!cell.card && canPlace && cellClick.emit({ row: r, col: c })"
            (keydown.enter)="!cell.card && canPlace && cellClick.emit({ row: r, col: c })"
            (keydown.space)="onCellSpace($event, r, c, cell)"
          >
            <app-card
              *ngIf="cell.card"
              [card]="cell.card"
              [owner]="cell.owner"
            />
            <span *ngIf="!cell.card && canPlace" class="board__cell-hint" aria-hidden="true">▶</span>
          </div>
        </ng-container>
      </div>
    </div>
  `,
  styleUrls: ['./game-board.component.scss'],
})
export class GameBoardComponent {
  @Input() board: BoardCell[][] = [];
  @Input() canPlace = false;
  @Input() playerScore = 5;
  @Input() opponentScore = 5;
  @Output() cellClick = new EventEmitter<{ row: number; col: number }>();

  cellLabel(r: number, c: number, cell: BoardCell): string {
    const pos = `Row ${r + 1}, column ${c + 1}`;
    if (cell.card) {
      return `${pos}: ${cell.card.name} (${cell.owner ?? 'neutral'})`;
    }
    return this.canPlace ? `${pos}: empty, place card here` : `${pos}: empty`;
  }

  onCellSpace(event: Event, r: number, c: number, cell: BoardCell): void {
    event.preventDefault();
    if (!cell.card && this.canPlace) {
      this.cellClick.emit({ row: r, col: c });
    }
  }
}
