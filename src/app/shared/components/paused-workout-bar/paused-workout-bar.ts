import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgIcon } from '@ng-icons/core';
import { formatElapsed } from '../workout-clock/format-elapsed';

/**
 * The workout while the user is elsewhere in the app (code only, decision 0023): sits above the
 * bottom navigation with the plan or activity name and the workout time. Paused, the time stands
 * still; a running workout can be left for its exercise history (decision 0028), then the time
 * keeps running. A tap emits `open` and the app opens the workout as it is.
 */
@Component({
  selector: 'app-paused-workout-bar',
  imports: [NgIcon, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block px-4' },
  template: `
    @let label = name() || ('workout.title' | transloco);
    @let texts = paused() ? 'workout.pausedBar' : 'workout.runningBar';
    <button
      type="button"
      class="flex h-16 w-full items-center gap-3 rounded-full border bg-card p-2 pr-4 text-left shadow-md"
      [attr.aria-label]="texts + '.label' | transloco: { name: label, time: time() }"
      (click)="open.emit()"
    >
      <span
        class="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
        aria-hidden="true"
      >
        <ng-icon [name]="paused() ? 'lucidePause' : 'lucideTimer'" size="20" />
      </span>
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="truncate text-sm font-semibold">{{ label }}</span>
        <span class="text-xs text-muted-foreground tabular-nums">
          {{ texts + '.status' | transloco: { time: time() } }}
        </span>
      </span>
      <ng-icon class="shrink-0 text-muted-foreground" name="lucideChevronRight" size="20" />
    </button>
  `,
})
export class PausedWorkoutBar {
  /** Plan name, or the activity of a cardio workout without a plan (decision 0025). */
  readonly name = input('');
  readonly elapsedMs = input(0);
  /** False for a running workout shown outside the workout screen. */
  readonly paused = input(true);

  readonly open = output<void>();

  protected readonly time = computed(() => formatElapsed(this.elapsedMs()));
}
