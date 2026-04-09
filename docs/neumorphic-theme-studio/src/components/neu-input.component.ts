import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-neu-input',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col gap-2">
      <label class="ml-2 text-xs font-bold uppercase tracking-wider neu-text-muted">{{ label() }}</label>
      <div class="relative group">
        <input 
          [type]="type()" 
          [placeholder]="placeholder()"
          class="w-full bg-[var(--bg-element)] rounded-xl px-4 py-3 outline-none transition-all duration-300
                 shadow-[inset_3px_3px_6px_var(--shadow-dark),inset_-3px_-3px_6px_var(--shadow-light)]
                 focus:shadow-[inset_5px_5px_10px_var(--shadow-dark),inset_-5px_-5px_10px_var(--shadow-light)]
                 text-[var(--text-primary)] placeholder-[var(--text-muted)]
                 border border-transparent focus:border-[var(--primary-light)]"
        />
        <div class="absolute inset-0 rounded-xl pointer-events-none border border-black/5 dark:border-white/5"></div>
      </div>
    </div>
  `,
  styles: [`
    .neu-text-muted {
      color: var(--text-muted);
    }
  `]
})
export class NeuInputComponent {
  label = input.required<string>();
  placeholder = input<string>('');
  type = input<string>('text');
}