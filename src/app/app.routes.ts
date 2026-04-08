import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '',           loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
  { path: 'play',       loadComponent: () => import('./features/game/game-page/game-page.component').then(m => m.GamePageComponent) },
  { path: 'deck',       loadComponent: () => import('./features/deck-builder/deck-builder.component').then(m => m.DeckBuilderComponent) },
  { path: 'collection', loadComponent: () => import('./features/collection/collection.component').then(m => m.CollectionComponent) },
  { path: '**',         redirectTo: '' },
];
