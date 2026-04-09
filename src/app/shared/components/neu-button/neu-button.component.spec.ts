import { TestBed } from '@angular/core/testing';

import { NeuButtonComponent } from './neu-button.component';

describe('NeuButtonComponent', () => {
  it('defaults the native button type to button', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [NeuButtonComponent],
    }).createComponent(NeuButtonComponent);

    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement | null;

    expect(button).not.toBeNull();
    expect(button?.type).toBe('button');
  });

  it('forwards the configured type input to the native button', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [NeuButtonComponent],
    }).createComponent(NeuButtonComponent);

    fixture.componentRef.setInput('type', 'submit');
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement | null;

    expect(button).not.toBeNull();
    expect(button?.type).toBe('submit');
  });
});
