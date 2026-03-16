import { Component, inject } from '@angular/core';
import { GameService } from './services/game.service';
import { HomeComponent } from './components/home/home.component';
import { GameComponent } from './components/game/game.component';
import { ResultsComponent } from './components/results/results.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HomeComponent, GameComponent, ResultsComponent],
  template: `
    @if (game.screen() === 'home') {
      <app-home />
    }
    @if (game.screen() === 'game') {
      <app-game />
    }
    @if (game.screen() === 'results') {
      <app-results />
    }
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }
  `]
})
export class AppComponent {
  readonly game = inject(GameService);
}
