import { Component, Input, signal } from '@angular/core';
import { Club } from '../../models/club.model';

@Component({
  selector: 'app-club-shield',
  standalone: true,
  template: `
    <div class="shield"
      [title]="club.name"
      [style.--idx]="index"
      [style.--bx]="tx + 'px'"
      [style.--by]="ty + 'px'"
      [style.--br]="rot + 'deg'"
      [style.z-index]="zIndex"
    >
      @if (!imageError()) {
        <img
          [src]="club.logoUrl"
          [alt]="club.name"
          loading="lazy"
          (error)="onImageError()"
        />
      } @else {
        <div class="shield__fallback">
          <span>{{ club.shortName }}</span>
        </div>
      }
    </div>
  `,
  styleUrl: './club-shield.component.scss'
})
export class ClubShieldComponent {
  @Input() club!: Club;
  @Input() index: number = 0;
  @Input() tx: number = 0;
  @Input() ty: number = 0;
  @Input() rot: number = 0;
  @Input() zIndex: number = 1;

  readonly imageError = signal(false);

  onImageError(): void {
    this.imageError.set(true);
  }
}
