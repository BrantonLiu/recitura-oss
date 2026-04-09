import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-neu-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="neu-card p-6 h-full flex flex-col">
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .neu-card {
      background-color: var(--bg-card);
      border-radius: 1.5rem;
      box-shadow: 8px 8px 16px var(--shadow-dark), -8px -8px 16px var(--shadow-light);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }
  `]
})
export class NeuCardComponent {}
