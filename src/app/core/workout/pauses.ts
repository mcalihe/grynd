import { durationMs, toUtc, UtcTimestamp } from '../utils/time';

/** The part of a pause the duration needs; `resumedAt` is null while the workout is paused. */
export interface PauseSpan {
  pausedAt: UtcTimestamp;
  resumedAt: UtcTimestamp | null;
}

/** Paused time up to `until`; a pause open or ended later counts until then (decision 0023). */
export function pausedMs(pauses: readonly PauseSpan[], until: UtcTimestamp): number {
  return pauses.reduce((sum, { pausedAt, resumedAt }) => {
    const end = resumedAt && durationMs(resumedAt, until) > 0 ? resumedAt : until;
    return sum + Math.max(0, durationMs(pausedAt, end));
  }, 0);
}

/** Training time from the start until `until` without the pauses, so it stands still while paused. */
export function activeDurationMs(
  startedAt: UtcTimestamp,
  until: UtcTimestamp,
  pauses: readonly PauseSpan[],
): number {
  return Math.max(0, durationMs(startedAt, until) - pausedMs(pauses, until));
}

/**
 * When a workout ends that was active for `activeMs`: the reverse of `activeDurationMs`. Pauses
 * that begin before this end push it back (decision 0028). Every pause must have ended.
 */
export function finishAfter(
  startedAt: UtcTimestamp,
  activeMs: number,
  pauses: readonly { pausedAt: UtcTimestamp; resumedAt: UtcTimestamp }[],
): UtcTimestamp {
  let from = Date.parse(startedAt);
  let remaining = Math.max(0, activeMs);
  for (const pause of [...pauses].sort((a, b) => a.pausedAt.localeCompare(b.pausedAt))) {
    const active = Math.max(0, Date.parse(pause.pausedAt) - from);
    if (remaining <= active) {
      break;
    }
    remaining -= active;
    from = Math.max(from, Date.parse(pause.resumedAt));
  }
  return toUtc(new Date(from + remaining));
}
