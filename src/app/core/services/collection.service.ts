import { Injectable, signal } from '@angular/core';

export interface CollectionStats {
  ownedCardIds: number[];
  wins: number;
  losses: number;
  draws: number;
  deck: number[];  // up to 5 card ids
}

const STORAGE_KEY = 'ff8-tt-collection';

// Starter collection: a solid mix of level 4–7 cards so games feel competitive from the start
const DEFAULT_STARTER_IDS = [
  34, 35, 36, 37, 38,  // level 4
  39, 40, 41, 42, 43,  // level 4
  45, 46, 47, 49, 50,  // level 5
  56, 57, 58, 59, 60,  // level 6
  67, 68, 69, 70, 71,  // level 7
];

@Injectable({ providedIn: 'root' })
export class CollectionService {
  private _stats = signal<CollectionStats>(this.load());

  readonly stats = this._stats.asReadonly();

  private load(): CollectionStats {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { return JSON.parse(raw); } catch { /* fall through */ }
    }
    return {
      ownedCardIds: [...DEFAULT_STARTER_IDS],
      wins: 0,
      losses: 0,
      draws: 0,
      deck: [67, 68, 69, 70, 71],  // default deck: 5 level 7 cards
    };
  }

  private save(s: CollectionStats): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    this._stats.set({ ...s });
  }

  owns(cardId: number): boolean {
    return this._stats().ownedCardIds.includes(cardId);
  }

  addCard(cardId: number): void {
    const s = this._stats();
    if (!s.ownedCardIds.includes(cardId)) {
      this.save({ ...s, ownedCardIds: [...s.ownedCardIds, cardId] });
    }
  }

  recordWin(wonCardId: number): void {
    const s = this._stats();
    const ownedCardIds = s.ownedCardIds.includes(wonCardId)
      ? s.ownedCardIds
      : [...s.ownedCardIds, wonCardId];
    this.save({ ...s, wins: s.wins + 1, ownedCardIds });
  }

  recordLoss(lostCardId: number): void {
    const s = this._stats();
    const ownedCardIds = s.ownedCardIds.filter(id => id !== lostCardId);
    this.save({ ...s, losses: s.losses + 1, ownedCardIds });
  }

  recordDraw(): void {
    const s = this._stats();
    this.save({ ...s, draws: s.draws + 1 });
  }

  setDeck(cardIds: number[]): void {
    this.save({ ...this._stats(), deck: cardIds.slice(0, 5) });
  }

  getDeck(): number[] {
    return this._stats().deck;
  }

  resetCollection(): void {
    localStorage.removeItem(STORAGE_KEY);
    this._stats.set(this.load());
  }
}
