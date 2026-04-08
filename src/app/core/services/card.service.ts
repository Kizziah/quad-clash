import { Injectable } from '@angular/core';
import { Card, CardElement } from '../models/card.model';
import { ALL_CARDS } from './card-data';

@Injectable({ providedIn: 'root' })
export class CardService {
  getAll(): Card[] {
    return ALL_CARDS;
  }

  getById(id: number): Card | undefined {
    return ALL_CARDS.find(c => c.id === id);
  }

  getByLevel(level: number): Card[] {
    return ALL_CARDS.filter(c => c.level === level);
  }

  getByElement(element: CardElement): Card[] {
    return ALL_CARDS.filter(c => c.element === element);
  }

  /** Build a starting hand for the AI at given difficulty level cap */
  buildAiHand(maxLevel: number): Card[] {
    const pool = ALL_CARDS.filter(c => c.level <= maxLevel);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5);
  }
}
