import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmPopoverImports } from '@spartan-ng/helm/popover';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmCheckbox } from '@spartan-ng/helm/checkbox';
import { HlmSwitchImports } from '@spartan-ng/helm/switch';
import { HlmToggleGroupImports } from '@spartan-ng/helm/toggle-group';
import { NoteImage } from '../../core/exercises/exercise-notes.service';
import { NOTE_MAX_IMAGES } from '../../core/exercises/note-image';
import { ThemeMode, ThemeService } from '../../core/services/theme.service';
import { RELEASE_NOTES } from '../../core/whats-new/release-notes';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { HistoryRow } from '../../shared/components/history-row/history-row';
import { PlanCard } from '../../shared/components/plan-card/plan-card';
import { ProgressRing } from '../../shared/components/progress-ring/progress-ring';
import { WeekChart, WeekChartBar } from '../../shared/components/week-chart/week-chart';
import { BarChart, BarChartBar } from '../../shared/components/bar-chart/bar-chart';
import { DonutChart, DonutSegment } from '../../shared/components/donut-chart/donut-chart';
import { ExerciseNote } from '../../shared/components/exercise-note/exercise-note';
import { ExerciseNoteSheet } from '../../shared/components/exercise-note/exercise-note-sheet';
import { WeightStepSheet } from '../../shared/components/weight-step/weight-step-sheet';
import { DurationSheet } from '../../shared/components/duration-sheet/duration-sheet';
import { RestDurationSheet } from '../../shared/components/rest-duration/rest-duration-sheet';
import { ImportSheet } from '../../shared/components/import-sheet/import-sheet';
import { ExportSheet } from '../../shared/components/export-sheet/export-sheet';
import { KeyFigure, KeyFigures } from '../../shared/components/key-figures/key-figures';
import { NumberStepper } from '../../shared/components/number-stepper/number-stepper';
import { DURATION_FORMAT } from '../../shared/components/number-stepper/number-stepper.logic';
import { MonthCalendar } from '../../shared/components/month-calendar/month-calendar';
import { PeriodPager } from '../../shared/components/period-pager/period-pager';
import { Sparkline } from '../../shared/components/sparkline/sparkline';
import { calendarMonth } from '../../core/history/history-insights';
import { SegmentProgress } from '../../shared/components/segment-progress/segment-progress';
import { SegmentedControl } from '../../shared/components/segmented-control/segmented-control';
import { SetRow, SetRowState } from '../../shared/components/set-row/set-row';
import { CardioRow, CardioRowState } from '../../shared/components/cardio-row/cardio-row';
import {
  CardioStartItem,
  CardioStartSheet,
} from '../../shared/components/cardio-start-sheet/cardio-start-sheet';
import { StickyAction } from '../../shared/components/sticky-action/sticky-action';
import { TimerBar } from '../../shared/components/timer-bar/timer-bar';
import { WeekdayChips } from '../../shared/components/weekday-chips/weekday-chips';
import { ValueScrubber } from '../../shared/components/value-scrubber/value-scrubber';
import { PausedWorkoutBar } from '../../shared/components/paused-workout-bar/paused-workout-bar';
import { WorkoutClock } from '../../shared/components/workout-clock/workout-clock';
import { ReleaseNotesList } from '../../shared/components/whats-new/release-notes-list';
import { WhatsNewDialog } from '../../shared/components/whats-new/whats-new-dialog';
import { CelebrationService } from '../../shared/motion/celebration.service';
import { ExerciseCelebration } from '../workout/exercise-celebration';

/**
 * Dev-only catalogue of every UI building block in all states (route /dev/components, not in
 * production builds). Labels here are developer-facing and intentionally not translated.
 */
@Component({
  selector: 'app-components-showcase',
  imports: [
    NgIcon,
    HlmButton,
    HlmBadge,
    HlmInput,
    HlmSwitchImports,
    HlmCheckbox,
    HlmToggleGroupImports,
    HlmDropdownMenuImports,
    HlmPopoverImports,
    HlmSheetImports,
    HlmAlertDialogImports,
    SetRow,
    CardioRow,
    CardioStartSheet,
    NumberStepper,
    ValueScrubber,
    ProgressRing,
    SegmentProgress,
    TimerBar,
    WorkoutClock,
    PausedWorkoutBar,
    ExerciseNote,
    ExerciseNoteSheet,
    ReleaseNotesList,
    WhatsNewDialog,
    WeightStepSheet,
    RestDurationSheet,
    DurationSheet,
    ExportSheet,
    ImportSheet,
    PageHeader,
    PlanCard,
    WeekChart,
    BarChart,
    KeyFigures,
    PeriodPager,
    MonthCalendar,
    DonutChart,
    Sparkline,
    HistoryRow,
    StickyAction,
    WeekdayChips,
    SegmentedControl,
    ExerciseCelebration,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './components-showcase.html',
})
export class ComponentsShowcase {
  protected readonly weekBars: WeekChartBar[] = [
    { label: 'Mo', trained: false, value: 0 },
    { label: 'Di', trained: true, value: 0.8 },
    { label: 'Mi', trained: false, value: 0 },
    { label: 'Do', trained: true, value: 0.9 },
    { label: 'Fr', trained: false, value: 0 },
    { label: 'Sa', trained: true, value: 1 },
    { label: 'So', trained: false, value: 0 },
  ];

  // Statistics (Verlauf · Statistik, Kalender, Plan-Verlauf)
  protected readonly figures: KeyFigure[] = [
    { label: 'Trainings', value: '12', delta: '+2', tone: 'up' },
    { label: 'Dauer', value: '11 Std.', delta: '+1 Std. 5 Min.', tone: 'neutral' },
    { label: 'Volumen', value: '103 040 kg', delta: '+8 320 kg', tone: 'up' },
    { label: 'Sätze', value: '214', delta: '−4', tone: 'down' },
  ];
  protected readonly figure = signal(2);

  // Exercise note (decision 0019)
  protected readonly demoNote = signal(
    'Sitz auf Stufe 4, Füsse oben auf der Platte.\nLangsam ablassen, unten nicht ganz durchstrecken.\nIm letzten Satz halbe Wiederholungen.',
  );
  protected readonly noteOpen = signal(false);

  // What's new (decision 0020): the two newest versions, as after skipping one update
  protected readonly whatsNewNotes = RELEASE_NOTES.filter((entry) => entry.items.length).slice(
    0,
    2,
  );
  protected readonly whatsNewOpen = signal(false);

  // Note photos (decision 0021): catalog thumbnails stand in; picked files stay in memory.
  protected readonly demoImages = signal<NoteImage[]>(
    ['Leg_Press', 'Seated_Cable_Rows', 'Wide-Grip_Lat_Pulldown'].map((key) => ({
      id: key,
      src: `exercises/${key}.webp`,
    })),
  );
  protected readonly noteOnlyImages: NoteImage[] = [
    { id: 'bench', src: 'exercises/Barbell_Bench_Press_-_Medium_Grip.webp' },
  ];

  protected addDemoImages(files: File[]): void {
    this.demoImages.update((images) => [
      ...images,
      ...files.slice(0, NOTE_MAX_IMAGES - images.length).map((file, i) => ({
        id: `${file.name}-${Date.now()}-${i}`,
        src: URL.createObjectURL(file),
      })),
    ]);
  }

  protected removeDemoImage(id: string): void {
    this.demoImages.update((images) => images.filter((image) => image.id !== id));
  }
  // Weight step (decision 0022)
  protected readonly demoStep = signal(2);
  protected readonly stepOpen = signal(false);
  protected readonly cardioOpen = signal(false);
  protected readonly cardioPicked = signal('');
  protected readonly cardioItems: CardioStartItem[] = [
    { id: 'Grynd_Running', name: 'Laufen', icon: 'lucideFootprints' },
    { id: 'Rowing_Stationary', name: 'Rudergerät', icon: 'lucideWaves' },
    { id: 'Bicycling_Stationary', name: 'Ergometer', icon: 'lucideBike' },
    { id: 'Grynd_Hiking', name: 'Wandern', icon: 'lucideMountain' },
    { id: 'Rope_Jumping', name: 'Seilspringen', icon: 'lucideActivity' },
  ];
  // Rest per exercise in a workout (decision 0026)
  protected readonly demoRest = signal(90);
  protected readonly restOpen = signal(false);
  protected readonly demoDuration = signal<number | null>(18_600);
  protected readonly durationOpen = signal(false);
  // Export and import (decision 0027)
  protected readonly shareOpen = signal(false);
  protected readonly importOpen = signal(false);
  protected readonly monthBars: BarChartBar[] = Array.from({ length: 30 }, (_, i) => {
    const trained = [0, 2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 28].includes(i);
    return {
      value: trained ? 0.8 + ((i * 7) % 5) / 25 : 0,
      filled: trained,
      label: i % 7 === 0 ? String(i + 1) : '',
      description: `${i + 1}. September`,
    };
  });
  protected readonly today = new Date(2026, 8, 30);
  protected readonly calendarDay = signal<Date | null>(new Date(2026, 8, 29));
  protected readonly calendar = calendarMonth(
    this.today,
    [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 29].map((day) => ({
      id: `d${day}`,
      planId: 'p1',
      planName: 'Oberkörper',
      startedAt: new Date(2026, 8, day, 18).toISOString(),
      finishedAt: new Date(2026, 8, day, 19).toISOString(),
      pausedMs: 0,
      exerciseCount: 6,
      setCount: 18,
      volumeKg: 8420,
      activityId: null,
      cardioCount: 0,
      distanceM: 0,
      bodyWeightKg: null,
      energy: null,
    })),
  );
  protected readonly muscles: DonutSegment[] = (
    [
      ['chest', 'Brust', 48],
      ['back', 'Rücken', 44],
      ['shoulders', 'Schultern', 30],
      ['legs', 'Beine', 41],
      ['glutes', 'Po', 0],
      ['arms', 'Arme', 27],
      ['core', 'Core', 12],
    ] as const
  ).map(([key, label, value]) => ({ key, label, value, color: `var(--muscle-${key})` }));

  protected readonly theme = inject(ThemeService);
  protected readonly themeModes: ThemeMode[] = ['system', 'light', 'dark'];
  protected readonly buttonVariants = [
    'default',
    'secondary',
    'outline',
    'ghost',
    'destructive',
  ] as const;
  protected readonly setStates: SetRowState[] = ['open', 'completed', 'record', 'menu-open'];
  protected readonly cardioStates: CardioRowState[] = ['open', 'completed', 'menu-open'];
  protected readonly ringValues = [0, 1 / 3, 1 / 2, 2 / 3, 1];
  protected readonly segments = [
    { done: 3, total: 3 },
    { done: 2, total: 3 },
    { done: 1, total: 3 },
    { done: 0, total: 3 },
    { done: 0, total: 4 },
    { done: 0, total: 3 },
  ];
  protected readonly segmentLabels = this.segments.map((_, i) => `Übung ${i + 1}`);
  protected readonly currentSegment = signal(2);
  protected readonly restSeconds = signal(90);
  protected readonly durationFormat = DURATION_FORMAT;
  /** Live demo of the rolling clock: counts down from 0:15 and restarts. */
  protected readonly demoRemainingMs = signal(15_000);
  private readonly demoTick = setInterval(
    () => this.demoRemainingMs.update((ms) => (ms <= 0 ? 15_000 : ms - 1000)),
    1000,
  );
  private readonly demoCleanup = inject(DestroyRef).onDestroy(() => clearInterval(this.demoTick));
  protected readonly weekdays = signal<readonly number[]>([1, 4]);
  protected readonly themeOptions = [
    { value: 'system' as const, label: 'Automatisch' },
    { value: 'light' as const, label: 'Hell' },
    { value: 'dark' as const, label: 'Dunkel' },
  ];
  protected readonly unit = signal<'kg' | 'lb'>('kg');
  protected readonly unitOptions = [
    { value: 'kg' as const, label: 'kg' },
    { value: 'lb' as const, label: 'lb' },
  ];
  protected readonly buttonSizes = ['sm', 'default', 'lg'] as const;

  // Celebrations (decision 0015): replay each moment.
  protected readonly celebration = inject(CelebrationService);
  protected readonly demoState = signal<SetRowState>('open');
  protected readonly demoSegments = signal([
    { done: 3, total: 3 },
    { done: 2, total: 3 },
    { done: 0, total: 3 },
  ]);
  protected readonly demoMoment = signal<DOMRect | null | undefined>(undefined);
  private readonly demoProgress = viewChild<SegmentProgress>('demoProgress');
  private stopFinale?: () => void;

  /** Set rows only celebrate transitions: go back to open first. */
  protected replaySet(state: 'completed' | 'record'): void {
    this.demoState.set('open');
    setTimeout(() => this.demoState.set(state), 50);
  }

  protected replayExercise(): void {
    this.demoSegments.update(([a, , c]) => [a, { done: 3, total: 3 }, c]);
    this.demoMoment.set(this.demoProgress()?.segmentRect(1) ?? null);
  }

  protected demoLanded(): void {
    void this.demoProgress()?.flash(1);
    this.celebration.collect(this.demoProgress()?.segmentRect(1));
    setTimeout(() => this.demoSegments.update(([a, , c]) => [a, { done: 2, total: 3 }, c]), 1500);
  }

  protected replayFinale(): void {
    this.stopFinale?.();
    this.stopFinale = this.celebration.finale();
  }
  protected readonly badgeVariants = [
    'default',
    'secondary',
    'success',
    'warning',
    'destructive',
  ] as const;
}
