import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-neu-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      [class]="getClasses()"
      class="transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:ring-opacity-50 flex items-center justify-center gap-2"
    >
      <ng-content></ng-content>
    </button>
  `,
  styles: [`
    button {
      color: var(--text-primary);
      font-weight: 600;
    }
    
    .btn-flat {
      background: var(--bg-element);
      box-shadow: 5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light);
    }
    .btn-flat:active {
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
    }

    .btn-pressed {
      background: var(--bg-element);
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
      color: var(--primary);
    }

    .btn-primary {
      background: var(--primary);
      color: #fff; /* Always white or light for primary contrast */
      box-shadow: 5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light);
    }
    .btn-primary:hover {
      background: var(--primary-hover);
    }
    .btn-primary:active {
      box-shadow: inset 2px 2px 4px rgba(0,0,0,0.3);
    }
  `]
})
export class NeuButtonComponent {
  primary = input(false);
  pressed = input(false);
  round = input(false);

  getClasses() {
    let classes = 'px-6 py-3 ';
    
    if (this.round()) {
      classes = 'p-3 rounded-full '; // Override padding for round buttons
    } else {
      classes += 'rounded-xl ';
    }

    if (this.primary()) {
      classes += 'btn-primary';
    } else if (this.pressed()) {
      classes += 'btn-pressed';
    } else {
      classes += 'btn-flat hover:text-[var(--primary)]';
    }
    return classes;
  }
}