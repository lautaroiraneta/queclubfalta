import { Component, inject } from '@angular/core';
import { GameService } from '../../services/game.service';
import { ClubShieldComponent } from '../club-shield/club-shield.component';
import { AnswerInputComponent } from '../answer-input/answer-input.component';
import { TimerComponent } from '../timer/timer.component';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [ClubShieldComponent, AnswerInputComponent, TimerComponent],
  template: `
    <div class="game">
      <header class="game__header">
        <span class="game__round">{{ game.roundLabel() }}</span>
        <app-timer />
        <span class="game__errors">
          @if (game.errorCount() > 0) {
            ❌ {{ game.errorCount() }}
          } @else {
            &nbsp;
          }
        </span>
      </header>

      <main class="game__grid">
        @for (item of game.visibleClubs(); track item.club.id) {
          <app-club-shield
            [club]="item.club"
            [index]="$index"
            [tx]="item.tx"
            [ty]="item.ty"
            [rot]="item.rot"
            [zIndex]="item.zIndex"
          />
        }
      </main>

      <footer class="game__footer">
        <app-answer-input />
      </footer>
    </div>
  `,
  styleUrl: './game.component.scss'
})
export class GameComponent {
  readonly game = inject(GameService);
}
