import { Component, inject } from '@angular/core';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-home',
  standalone: true,
  template: `
    <div class="home">
      <div class="home__card">
        <h1 class="home__title">¿Qué club falta?</h1>
        <p class="home__subtitle">Liga Profesional Argentina</p>
        <div class="home__shield-preview">⚽</div>
        <div class="home__rules">
          <p>Se muestran <strong>29 de 30 escudos</strong> de la Liga Profesional.</p>
          <p>Escribí el nombre del club que falta en cada ronda.</p>
          <p>Son <strong>5 rondas</strong> — cada ronda un club diferente.</p>
          <p>¡El tiempo corre desde que empezás hasta que terminás!</p>
        </div>
        <button class="home__btn" (click)="game.startGame()">
          Jugar
        </button>
      </div>
    </div>
  `,
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  readonly game = inject(GameService);
}
