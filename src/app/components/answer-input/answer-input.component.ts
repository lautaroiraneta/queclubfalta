import { Component, inject, signal, effect, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-answer-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="input-wrapper" [class]="game.inputState()">
      <input
        #answerInput
        type="text"
        placeholder="Escribí el club que falta..."
        [ngModel]="inputValue()"
        (ngModelChange)="inputValue.set($event)"
        (keydown.enter)="submit()"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
      />
      <button
        class="submit-btn"
        (click)="submit()"
        [disabled]="!inputValue().trim() || game.inputState() === 'correct'"
      >
        Confirmar
      </button>
    </div>
  `,
  styleUrl: './answer-input.component.scss'
})
export class AnswerInputComponent {
  readonly game = inject(GameService);
  readonly inputValue = signal('');

  @ViewChild('answerInput') answerInput!: ElementRef<HTMLInputElement>;

  constructor() {
    effect(() => {
      if (this.game.inputState() === 'correct') {
        this.inputValue.set('');
      }
    });
  }

  submit(): void {
    const val = this.inputValue().trim();
    if (!val || this.game.inputState() === 'correct') return;
    this.game.submitAnswer(val);
  }
}
