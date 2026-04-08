import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '../../../core/models/card.model';
import { PlayerOwner } from '../../../core/models/player.model';
import { CardComponent } from '../card/card.component';

@Component({
  selector: 'app-hand',
  standalone: true,
  imports: [CommonModule, CardComponent],
  template: `
    <section class="hand" [class.hand--player]="owner === 'player'" [class.hand--opponent]="owner === 'opponent'"
             [attr.aria-label]="owner === 'player' ? 'Your hand' : 'Opponent hand'">
      <div class="hand__label" aria-hidden="true">{{ owner === 'player' ? 'YOUR HAND' : 'OPPONENT' }}</div>
      <div class="hand__cards" role="list" [attr.aria-label]="owner === 'player' ? 'Your cards' : 'Opponent cards'">
        <div role="listitem" *ngFor="let card of cards; let i = index">
          <app-card
            [card]="card"
            [owner]="owner"
            [selected]="owner === 'player' && i === selectedIndex"
            [selectable]="owner === 'player' && isPlayerTurn"
            (cardClick)="cardSelected.emit(i)"
          />
        </div>
        <div class="hand__empty-slot" role="listitem" aria-label="Empty card slot" *ngFor="let _ of emptySlots">
          <span class="hand__empty-slot-text" aria-hidden="true">—</span>
        </div>
      </div>
    </section>
  `,
  styleUrls: ['./hand.component.scss'],
})
export class HandComponent {
  @Input() cards: Card[] = [];
  @Input() owner!: PlayerOwner;
  @Input() selectedIndex: number | null = null;
  @Input() isPlayerTurn = false;
  @Output() cardSelected = new EventEmitter<number>();

  get emptySlots(): null[] {
    return Array(Math.max(0, 5 - this.cards.length)).fill(null);
  }
}
