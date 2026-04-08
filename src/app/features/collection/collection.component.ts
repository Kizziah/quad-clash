import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CardService } from '../../core/services/card.service';
import { CollectionService } from '../../core/services/collection.service';
import { CardComponent } from '../game/card/card.component';

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [CommonModule, CardComponent],
  template: `
    <div class="collection" id="main-content">
      <div class="collection__header">
        <button class="btn-ghost" (click)="goHome()">
          <span aria-hidden="true">◀</span> BACK
        </button>
        <h1 class="collection__title">CARD COLLECTION</h1>
        <div class="collection__count" [attr.aria-label]="stats().ownedCardIds.length + ' of 110 cards owned'">
          {{ stats().ownedCardIds.length }} / 110
        </div>
      </div>

      <!-- Stats Banner -->
      <section class="collection__stats" aria-label="Your stats">
        <div class="collection__stat">
          <span class="collection__stat-label" id="cstat-wins">WINS</span>
          <span class="collection__stat-val collection__stat-val--win" aria-labelledby="cstat-wins">{{ stats().wins }}</span>
        </div>
        <div class="collection__stat">
          <span class="collection__stat-label" id="cstat-draws">DRAWS</span>
          <span class="collection__stat-val" aria-labelledby="cstat-draws">{{ stats().draws }}</span>
        </div>
        <div class="collection__stat">
          <span class="collection__stat-label" id="cstat-losses">LOSSES</span>
          <span class="collection__stat-val collection__stat-val--loss" aria-labelledby="cstat-losses">{{ stats().losses }}</span>
        </div>
        <div class="collection__stat">
          <span class="collection__stat-label" id="cstat-winrate">WIN RATE</span>
          <span class="collection__stat-val" aria-labelledby="cstat-winrate">{{ winRate() }}%</span>
        </div>
      </section>

      <!-- Filter Bar -->
      <div class="collection__filters" role="group" aria-label="Filter cards">
        <span class="collection__filter-label" id="level-filter-label">LEVEL:</span>
        <button
          *ngFor="let lvl of levels"
          class="filter-btn"
          [class.filter-btn--active]="filterLevel() === lvl"
          [attr.aria-pressed]="filterLevel() === lvl"
          [attr.aria-label]="'Level ' + lvl + (filterLevel() === lvl ? ', active' : '')"
          (click)="filterLevel.set(filterLevel() === lvl ? null : lvl)"
        >{{ lvl }}</button>

        <button
          class="filter-btn"
          [class.filter-btn--active]="showOwnedOnly()"
          [attr.aria-pressed]="showOwnedOnly()"
          (click)="showOwnedOnly.set(!showOwnedOnly())"
        >OWNED</button>
      </div>

      <!-- Card Grid -->
      <div class="collection__grid" role="list" aria-label="Card collection">
        <div
          *ngFor="let card of filteredCards()"
          class="collection__card-wrap"
          role="listitem"
          [class.collection__card-wrap--locked]="!isOwned(card.id)"
          [attr.aria-label]="card.name + (isOwned(card.id) ? ', owned' : ', locked')"
        >
          <app-card
            [card]="card"
            [owner]="isOwned(card.id) ? 'player' : null"
          />
          <div class="collection__card-lock" *ngIf="!isOwned(card.id)" aria-hidden="true">🔒</div>
          <div class="collection__card-label" aria-hidden="true">{{ card.name }}</div>
        </div>
      </div>

      <div class="collection__reset">
        <button class="btn-danger" (click)="reset()">RESET COLLECTION</button>
      </div>
    </div>
  `,
  styleUrls: ['./collection.component.scss'],
})
export class CollectionComponent {
  private router = inject(Router);
  private cardService = inject(CardService);
  private collectionService = inject(CollectionService);

  readonly levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  readonly filterLevel = signal<number | null>(null);
  readonly showOwnedOnly = signal(false);
  readonly stats = this.collectionService.stats;

  readonly allCards = this.cardService.getAll();

  readonly filteredCards = computed(() => {
    let cards = this.allCards;
    const lvl = this.filterLevel();
    if (lvl) cards = cards.filter(c => c.level === lvl);
    if (this.showOwnedOnly()) cards = cards.filter(c => this.isOwned(c.id));
    return cards;
  });

  readonly winRate = computed(() => {
    const s = this.stats();
    const total = s.wins + s.losses + s.draws;
    if (!total) return 0;
    return Math.round((s.wins / total) * 100);
  });

  isOwned(id: number): boolean {
    return this.collectionService.owns(id);
  }

  reset(): void {
    if (confirm('Reset all collection data?')) {
      this.collectionService.resetCollection();
    }
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
