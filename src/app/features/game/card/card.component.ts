import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '../../../core/models/card.model';
import { PlayerOwner } from '../../../core/models/player.model';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="card"
      [class.card--player]="owner === 'player'"
      [class.card--opponent]="owner === 'opponent'"
      [class.card--selected]="selected"
      [class.card--selectable]="selectable"
      [attr.role]="selectable ? 'button' : null"
      [attr.tabindex]="selectable ? 0 : null"
      [attr.aria-pressed]="selectable ? selected : null"
      [attr.aria-label]="selectable ? cardLabel() : null"
      (click)="selectable && cardClick.emit()"
      (keydown.enter)="selectable && cardClick.emit()"
      (keydown.space)="selectable && onSpace($event)"
    >
      <div class="card__top" aria-hidden="true">{{ formatVal(card.values.top) }}</div>
      <div class="card__mid">
        <div class="card__left" aria-hidden="true">{{ formatVal(card.values.left) }}</div>
        <div class="card__art">
          <div class="card__artwork" aria-hidden="true">{{ card.art }}</div>
          <div class="card__name">{{ card.name }}</div>
          <div class="card__meta" aria-hidden="true">
            <span class="card__level">{{ '★'.repeat(card.level) }}</span>
            <span class="card__element-badge" *ngIf="card.element !== 'none'">{{ elementIcon(card.element) }}</span>
          </div>
        </div>
        <div class="card__right" aria-hidden="true">{{ formatVal(card.values.right) }}</div>
      </div>
      <div class="card__bottom" aria-hidden="true">{{ formatVal(card.values.bottom) }}</div>
      <!-- Accessible stats for screen readers -->
      <span class="sr-only">
        Level {{ card.level }}{{ card.element !== 'none' ? ', ' + card.element : '' }}.
        Top {{ formatVal(card.values.top) }},
        Left {{ formatVal(card.values.left) }},
        Right {{ formatVal(card.values.right) }},
        Bottom {{ formatVal(card.values.bottom) }}.
      </span>
    </div>
  `,
  styleUrls: ['./card.component.scss'],
})
export class CardComponent {
  @Input() card!: Card;
  @Input() owner: PlayerOwner | null = null;
  @Input() selected = false;
  @Input() selectable = false;
  @Output() cardClick = new EventEmitter<void>();

  formatVal(v: number): string {
    return v === 10 ? 'A' : String(v);
  }

  elementIcon(el: string): string {
    const icons: Record<string, string> = {
      fire: '🔥', ice: '❄️', thunder: '⚡', earth: '🌍',
      poison: '☠️', wind: '🌀', water: '💧', holy: '✨',
      dragon: '🐉', ghost: '👻', ogre: '👹', goblin: '👺',
      undead: '💀', zombie: '🧟', vampire: '🧛', troll: '🧌', alien: '👽',
    };
    return icons[el] ?? '';
  }

  cardLabel(): string {
    const v = this.card.values;
    const el = this.card.element !== 'none' ? `, ${this.card.element}` : '';
    const state = this.selected ? ', selected' : '';
    return `${this.card.name}, Level ${this.card.level}${el}. Top ${this.formatVal(v.top)}, Left ${this.formatVal(v.left)}, Right ${this.formatVal(v.right)}, Bottom ${this.formatVal(v.bottom)}${state}`;
  }

  onSpace(event: Event): void {
    event.preventDefault();
    this.cardClick.emit();
  }
}
