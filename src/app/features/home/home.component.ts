import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CollectionService } from '../../core/services/collection.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="home" id="main-content">
      <div class="home__logo" aria-label="Quad Clash Card Game - Board Edition" role="banner">
        <div class="home__logo-ff" aria-hidden="true">QUAD CLASH</div>
        <div class="home__logo-title" aria-hidden="true">CARD GAME</div>
        <div class="home__logo-sub" aria-hidden="true">BOARD EDITION</div>
      </div>

      <nav class="home__nav" aria-label="Main menu">
        <button class="home__btn" (click)="play()">
          <span class="home__btn-icon" aria-hidden="true">⚔</span> PLAY
        </button>
        <button class="home__btn" (click)="deck()">
          <span class="home__btn-icon" aria-hidden="true">🃏</span> DECK BUILDER
        </button>
        <button class="home__btn" (click)="collection()">
          <span class="home__btn-icon" aria-hidden="true">📚</span> COLLECTION
        </button>
      </nav>

      <section class="home__stats" aria-label="Your stats">
        <div class="home__stat">
          <span class="home__stat-label" id="stat-wins">WINS</span>
          <span class="home__stat-value home__stat-value--win" aria-labelledby="stat-wins">{{ stats().wins }}</span>
        </div>
        <div class="home__stat">
          <span class="home__stat-label" id="stat-draws">DRAWS</span>
          <span class="home__stat-value" aria-labelledby="stat-draws">{{ stats().draws }}</span>
        </div>
        <div class="home__stat">
          <span class="home__stat-label" id="stat-losses">LOSSES</span>
          <span class="home__stat-value home__stat-value--loss" aria-labelledby="stat-losses">{{ stats().losses }}</span>
        </div>
        <div class="home__stat">
          <span class="home__stat-label" id="stat-cards">CARDS</span>
          <span class="home__stat-value home__stat-value--cards" aria-labelledby="stat-cards">{{ stats().ownedCardIds.length }}/110</span>
        </div>
      </section>

      <div class="home__footer" aria-label="Current rule: Basic Flip, Quad Grid">RULE: BASIC FLIP &bull; QUAD GRID</div>
    </div>
  `,
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  private router = inject(Router);
  private collectionService = inject(CollectionService);
  readonly stats = this.collectionService.stats;

  play()       { this.router.navigate(['/play']); }
  deck()       { this.router.navigate(['/deck']); }
  collection() { this.router.navigate(['/collection']); }
}
