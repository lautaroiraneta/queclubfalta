import { Component, inject } from '@angular/core';
import { GameService } from '../../services/game.service';
import { GameResult } from '../../models/club.model';

@Component({
  selector: 'app-results',
  standalone: true,
  template: `
    @if (game.gameResult(); as result) {
      <div class="results">
        <div class="results__card">
          <div class="results__stars">{{ starRating(result) }}</div>
          <h1 class="results__title">¡Juego completado!</h1>
          <div class="results__stats">
            <div class="results__stat">
              <span class="results__stat-label">Tiempo</span>
              <span class="results__stat-value">{{ formatTime(result.totalTimeMs) }}</span>
            </div>
            <div class="results__stat">
              <span class="results__stat-label">Errores</span>
              <span class="results__stat-value" [class.results__stat-value--good]="result.errorCount === 0">
                {{ result.errorCount }}
              </span>
            </div>
          </div>
          @if (result.errorCount === 0) {
            <p class="results__message">¡Perfecto! Conocés todos los clubes 🏆</p>
          } @else if (result.errorCount <= 5) {
            <p class="results__message">¡Muy bien! Casi sin errores 👏</p>
          } @else {
            <p class="results__message">¡Buen intento! Seguí practicando ⚽</p>
          }
          <div class="results__actions">
            <button class="results__btn results__btn--primary" (click)="game.startGame()">
              Jugar de nuevo
            </button>
            <button class="results__btn results__btn--secondary" (click)="game.resetToHome()">
              Inicio
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: './results.component.scss'
})
export class ResultsComponent {
  readonly game = inject(GameService);

  formatTime(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSec / 60);
    const seconds = totalSec % 60;
    if (minutes === 0) return `${seconds}s`;
    return `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
  }

  starRating(result: GameResult): string {
    if (result.errorCount === 0) return '⭐⭐⭐';
    if (result.errorCount <= 5) return '⭐⭐';
    return '⭐';
  }
}
