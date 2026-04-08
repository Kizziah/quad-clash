import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CardService } from '../../core/services/card.service';
import { CollectionService } from '../../core/services/collection.service';
import { Card } from '../../core/models/card.model';
import { CardComponent } from '../game/card/card.component';

@Component({
  selector: 'app-deck-builder',
  standalone: true,
  imports: [CommonModule, CardComponent],
  template: `
    <div class="deck-builder" id="main-content">
      <div class="deck-builder__header">
        <button class="btn-ghost" (click)="goHome()">
          <span aria-hidden="true">◀</span> BACK
        </button>
        <h1 class="deck-builder__title">DECK BUILDER</h1>
        <button
          class="btn-primary"
          [disabled]="selectedIds().length !== 5"
          [attr.aria-label]="'Save deck, ' + selectedIds().length + ' of 5 cards selected'"
          (click)="saveDeck()"
        >SAVE DECK ({{ selectedIds().length }}/5)</button>
      </div>

      <!-- Current Deck -->
      <section class="deck-builder__deck" aria-label="Current deck">
        <div class="deck-builder__deck-label" aria-hidden="true">CURRENT DECK</div>
        <div class="deck-builder__deck-cards" role="list" aria-label="Deck cards">
          <div role="listitem" *ngFor="let card of deckCards()">
            <app-card
              [card]="card"
              owner="player"
              [selectable]="true"
              (cardClick)="toggleCard(card)"
            />
          </div>
          <div class="deck-builder__empty-slot" role="listitem" aria-label="Empty deck slot" *ngFor="let _ of emptyDeckSlots()">
            <span aria-hidden="true">?</span>
          </div>
        </div>
      </section>

      <!-- Filter Bar -->
      <div class="deck-builder__filters" role="group" aria-label="Filter cards by level">
        <span class="deck-builder__filter-label" aria-hidden="true">LEVEL:</span>
        <button
          *ngFor="let lvl of levels"
          class="filter-btn"
          [class.filter-btn--active]="filterLevel() === lvl"
          [attr.aria-pressed]="filterLevel() === lvl"
          [attr.aria-label]="'Level ' + lvl + (filterLevel() === lvl ? ', active' : '')"
          (click)="filterLevel.set(filterLevel() === lvl ? null : lvl)"
        >{{ lvl }}</button>
      </div>

      <!-- Collection Grid -->
      <div class="deck-builder__collection" role="list" aria-label="Available cards">
        <div
          *ngFor="let card of filteredCards()"
          class="deck-builder__card-wrap"
          role="listitem"
          [class.deck-builder__card-wrap--selected]="isSelected(card.id)"
          [class.deck-builder__card-wrap--locked]="!isOwned(card.id)"
          [attr.aria-label]="card.name + (isOwned(card.id) ? (isSelected(card.id) ? ', in deck' : ', available') : ', locked')"
        >
          <app-card
            [card]="card"
            [owner]="isSelected(card.id) ? 'player' : null"
            [selectable]="isOwned(card.id)"
            (cardClick)="toggleCard(card)"
          />
          <div class="deck-builder__lock" *ngIf="!isOwned(card.id)" aria-hidden="true">🔒</div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./deck-builder.component.scss'],
})
export class DeckBuilderComponent {
  private router = inject(Router);
  private cardService = inject(CardService);
  private collectionService = inject(CollectionService);

  readonly levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  readonly filterLevel = signal<number | null>(null);
  readonly selectedIds = signal<number[]>(this.collectionService.getDeck());

  readonly allCards = this.cardService.getAll();

  readonly filteredCards = computed(() => {
    const lvl = this.filterLevel();
    return lvl ? this.allCards.filter(c => c.level === lvl) : this.allCards;
  });

  readonly deckCards = computed(() =>
    this.selectedIds()
      .map(id => this.cardService.getById(id))
      .filter((c): c is Card => !!c)
  );

  readonly emptyDeckSlots = computed(() =>
    Array(Math.max(0, 5 - this.selectedIds().length)).fill(null)
  );

  isOwned(id: number): boolean {
    return this.collectionService.owns(id);
  }

  isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  toggleCard(card: Card): void {
    if (!this.isOwned(card.id)) return;
    const ids = this.selectedIds();
    if (ids.includes(card.id)) {
      this.selectedIds.set(ids.filter(id => id !== card.id));
    } else if (ids.length < 5) {
      this.selectedIds.set([...ids, card.id]);
    }
  }

  saveDeck(): void {
    this.collectionService.setDeck(this.selectedIds());
    this.router.navigate(['/']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
