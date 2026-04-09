import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-neu-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      [type]="type()"
      [class]="getClasses()"
      [disabled]="disabled()"
      class="transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:ring-opacity-50 flex items-center justify-center gap-2"
    >
      <ng-content></ng-content>
    </button>
  `,
  styles: [`
    button {
      color: var(--text-primary);
      font-weight: 600;
      border: none;
      cursor: pointer;
    }

    /* Flat/Default button - 凸起效果 */
    .btn-flat {
      background: var(--bg-element);
      box-shadow: 5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light);
    }

    .btn-flat:hover {
      color: var(--primary);
    }

    .btn-flat:active {
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
    }

    /* Pressed button - 凹陷效果 */
    .btn-pressed {
      background: var(--bg-element);
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
      color: var(--primary);
    }

    /* Primary button - 主要按钮 */
    .btn-primary {
      background: var(--primary);
      color: #fff;
      box-shadow: 5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light);
    }

    .btn-primary:hover {
      background: var(--primary-hover);
    }

    .btn-primary:active {
      box-shadow: inset 2px 2px 4px rgba(0,0,0,0.3);
    }

    /* Disabled state */
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      pointer-events: none;
    }
  `]
})
export class NeuButtonComponent {
  // Preserve native form semantics for submit/reset buttons.
  type = input<'submit' | 'reset' | 'button'>('button');
  primary = input<boolean>(false);
  pressed = input<boolean>(false);
  round = input<boolean>(false);
  size = input<'sm' | 'md' | 'lg'>('md');
  disabled = input<boolean>(false);

  getClasses() {
    let classes = '';

    // Size classes
    switch (this.size()) {
      case 'sm':
        classes += 'px-4 py-2 text-sm ';
        break;
      case 'lg':
        classes += 'px-8 py-4 text-lg ';
        break;
      default:
        classes += 'px-6 py-3 text-base ';
    }

    // Round or rounded
    if (this.round()) {
      classes += 'rounded-full ';
    } else {
      classes += 'rounded-xl ';
    }

    // Variant classes
    if (this.primary()) {
      classes += 'btn-primary';
    } else if (this.pressed()) {
      classes += 'btn-pressed';
    } else {
      classes += 'btn-flat';
    }

    return classes;
  }
}
