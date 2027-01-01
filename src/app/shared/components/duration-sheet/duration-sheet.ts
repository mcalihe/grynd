import { ChangeDetectionStrategy, Component, inject, input, model, output } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { NumberStepper } from '../number-stepper/number-stepper';
import { DURATION_FORMAT } from '../number-stepper/number-stepper.logic';

/** A duration offered as a chip, e.g. «Bis zum letzten Satz: 54 Min.». */
export interface DurationSuggestion {
  label: string;
  seconds: number;
}

/**
 * Bottom sheet to correct the duration of a finished workout (decision 0028): a stepper in 1 min
 * steps, the resulting start and end, and optionally a suggestion as a chip. Nothing changes
 * until `save`; closing the sheet discards the value.
 */
@Component({
  selector: 'app-duration-sheet',
  imports: [HlmButton, HlmSheetImports, NumberStepper, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hlm-sheet side="bottom" [state]="open() ? 'open' : 'closed'" (closed)="open.set(false)">
      <hlm-sheet-content *hlmSheetPortal="let ctx">
        <hlm-sheet-header>
          <h3 hlmSheetTitle class="pr-8">{{ 'durationSheet.title' | transloco }}</h3>
          <p hlmSheetDescription>{{ 'durationSheet.hint' | transloco }}</p>
        </hlm-sheet-header>
        <div class="flex flex-col gap-3 px-4 pb-6">
          @if (suggestion(); as s) {
            <button
              type="button"
              data-suggestion
              class="min-h-11 rounded-full px-4 py-2 text-sm font-medium"
              [class]="
                s.seconds === seconds()
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground'
              "
              [attr.aria-pressed]="s.seconds === seconds()"
              (click)="seconds.set(s.seconds)"
            >
              {{ s.label }}
            </button>
          }
          <app-number-stepper
            [stretch]="true"
            [label]="'durationSheet.duration' | transloco"
            [(value)]="seconds"
            [stepSize]="60"
            [min]="60"
            [max]="maxSeconds()"
            [format]="format"
          />
          <p
            class="min-h-5 text-center text-sm text-muted-foreground"
            aria-live="polite"
            data-range
          >
            {{ range() }}
          </p>
          <button
            hlmBtn
            size="lg"
            class="w-full"
            [disabled]="seconds() === null"
            (click)="submit()"
          >
            {{ 'common.save' | transloco }}
          </button>
        </div>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class DurationSheet {
  readonly open = model(false);
  /** The chosen duration in seconds; null while the field is empty. */
  readonly seconds = model<number | null>(null);
  readonly maxSeconds = input(86_400);
  /** Start and end for the chosen duration, e.g. "18:02 – 18:56". */
  readonly range = input('');
  readonly suggestion = input<DurationSuggestion | null>(null);
  /** The confirmed duration in seconds. */
  readonly save = output<number>();

  private readonly document = inject(DOCUMENT);
  protected readonly format = DURATION_FORMAT;

  protected submit(): void {
    // iOS keeps the focus in the field when a button is tapped: commit what was typed first.
    (this.document.activeElement as HTMLElement | null)?.blur();
    const seconds = this.seconds();
    if (seconds !== null) {
      this.save.emit(seconds);
      this.open.set(false);
    }
  }
}
