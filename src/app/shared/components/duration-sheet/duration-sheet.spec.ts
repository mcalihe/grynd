import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DurationSheet, DurationSuggestion } from './duration-sheet';

describe('DurationSheet', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { de: { 'common.save': 'Speichern' } },
          translocoConfig: { availableLangs: ['de'], defaultLang: 'de' },
        }),
      ],
    });
  });

  afterEach(() =>
    document.body.querySelectorAll('.cdk-overlay-container').forEach((e) => e.remove()),
  );

  async function open(seconds: number, suggestion: DurationSuggestion | null = null) {
    const fixture = TestBed.createComponent(DurationSheet);
    const save = vi.fn();
    fixture.componentInstance.save.subscribe(save);
    fixture.componentRef.setInput('seconds', seconds);
    fixture.componentRef.setInput('suggestion', suggestion);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const body = document.body;
    const button = (text: string) =>
      [...body.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!;
    return { fixture, save, body, button };
  }

  it('changes in minutes and saves only on confirmation', async () => {
    const { fixture, save, body, button } = await open(1500);
    body.querySelector<HTMLButtonElement>('app-number-stepper button:last-child')!.click();
    await fixture.whenStable();
    expect(save).not.toHaveBeenCalled();

    button('Speichern').click();
    expect(save).toHaveBeenCalledExactlyOnceWith(1560);
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('commits a value still being typed', async () => {
    const { fixture, save, body, button } = await open(1500);
    body.querySelector<HTMLElement>('[role="spinbutton"]')!.click();
    await fixture.whenStable();
    const field = body.querySelector<HTMLInputElement>('app-number-stepper input')!;
    field.focus();
    field.value = '40';

    button('Speichern').click();
    expect(save).toHaveBeenCalledExactlyOnceWith(2400);
  });

  it('cannot save without a value', async () => {
    const { fixture, button } = await open(1500);
    fixture.componentInstance.seconds.set(null);
    await fixture.whenStable();
    expect(button('Speichern').disabled).toBe(true);
  });

  it('offers the suggestion and marks it once taken', async () => {
    const { fixture, save, button } = await open(18_600, { label: 'Letzter Satz', seconds: 3240 });
    const chip = button('Letzter Satz');
    expect(chip.getAttribute('aria-pressed')).toBe('false');
    chip.click();
    await fixture.whenStable();
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    expect(save).not.toHaveBeenCalled();

    button('Speichern').click();
    expect(save).toHaveBeenCalledExactlyOnceWith(3240);
  });
});
