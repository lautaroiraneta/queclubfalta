import { Component, inject } from '@angular/core';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-timer',
  standalone: true,
  template: `<span class="timer">⏱ {{ game.elapsedFormatted() }}</span>`,
  styles: [`
    .timer {
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--accent);
      font-variant-numeric: tabular-nums;
      letter-spacing: 1px;
    }
  `]
})
export class TimerComponent {
  readonly game = inject(GameService);
}
