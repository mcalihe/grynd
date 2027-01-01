import { activeDurationMs, finishAfter, pausedMs } from './pauses';

const at = (minute: number) => new Date(Date.UTC(2026, 9, 1, 18, minute)).toISOString();
const MIN = 60_000;

describe('pausedMs', () => {
  it('sums ended pauses and counts an open one until now', () => {
    const pauses = [
      { pausedAt: at(10), resumedAt: at(15) },
      { pausedAt: at(30), resumedAt: null },
    ];
    expect(pausedMs([], at(40))).toBe(0);
    expect(pausedMs(pauses, at(40))).toBe(15 * MIN);
  });

  it('leaves out what lies after the given time', () => {
    const pauses = [
      { pausedAt: at(10), resumedAt: at(20) },
      { pausedAt: at(30), resumedAt: at(40) },
    ];
    expect(pausedMs(pauses, at(15))).toBe(5 * MIN);
    expect(pausedMs(pauses, at(25))).toBe(10 * MIN);
  });

  it('never counts a pause backwards', () => {
    expect(pausedMs([{ pausedAt: at(20), resumedAt: at(10) }], at(30))).toBe(0);
  });
});

describe('activeDurationMs', () => {
  it('leaves out the pauses', () => {
    const pauses = [{ pausedAt: at(10), resumedAt: at(15) }];
    expect(activeDurationMs(at(0), at(40), pauses)).toBe(35 * MIN);
  });

  it('stands still while paused', () => {
    const pauses = [{ pausedAt: at(20), resumedAt: null }];
    expect(activeDurationMs(at(0), at(25), pauses)).toBe(20 * MIN);
    expect(activeDurationMs(at(0), at(90), pauses)).toBe(20 * MIN);
  });

  it('is never negative', () => {
    expect(activeDurationMs(at(10), at(0), [])).toBe(0);
  });
});

describe('finishAfter', () => {
  const pauses = [
    { pausedAt: at(30), resumedAt: at(40) },
    { pausedAt: at(10), resumedAt: at(15) },
  ];

  it('adds the active time to the start', () => {
    expect(finishAfter(at(0), 45 * MIN, [])).toBe(at(45));
  });

  it('skips the pauses before the end and ignores later ones', () => {
    expect(finishAfter(at(0), 8 * MIN, pauses)).toBe(at(8));
    expect(finishAfter(at(0), 20 * MIN, pauses)).toBe(at(25));
    expect(finishAfter(at(0), 30 * MIN, pauses)).toBe(at(45));
  });

  it('ends before a pause that starts right then', () => {
    expect(finishAfter(at(0), 25 * MIN, pauses)).toBe(at(30));
  });

  it('reverses activeDurationMs', () => {
    for (const minutes of [1, 10, 11, 25, 26, 90]) {
      const end = finishAfter(at(0), minutes * MIN, pauses);
      expect(activeDurationMs(at(0), end, pauses)).toBe(minutes * MIN);
    }
  });
});
