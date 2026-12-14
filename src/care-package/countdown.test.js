import { describe, expect, it } from 'vitest';
import {
  computeRemainingMs,
  deriveMysteryState,
  formatManilaAppointment,
  parseTargetMs,
  splitDuration,
} from './countdown.js';

describe('care-package countdown helpers', () => {
  it('returns UNSCHEDULED and placeholder digits when targetAt is null or invalid', () => {
    expect(parseTargetMs(null)).toBeNull();
    expect(parseTargetMs('not-a-date')).toBeNull();
    expect(deriveMysteryState({ targetAt: null, released: true }, Date.now())).toBe('UNSCHEDULED');
    expect(computeRemainingMs(null, Date.now())).toBeNull();
    expect(splitDuration(null)).toEqual({ days: '--', hours: '--', minutes: '--', seconds: '--' });
  });

  it('computes future countdown and clamps at zero without ever auto-unlocking', () => {
    const targetAt = '2026-12-20T23:11:00+08:00';
    const targetMs = Date.parse(targetAt);

    // 2 days, 3 hours, 4 minutes, 5 seconds before target
    const futureNow = targetMs - (((2 * 24 + 3) * 60 + 4) * 60 + 5) * 1000;
    expect(deriveMysteryState({ targetAt, released: false }, futureNow)).toBe('COUNTING_DOWN');
    // Even if released flag were somehow true before target, never unlock prematurely
    expect(deriveMysteryState({ targetAt, released: true }, futureNow)).toBe('COUNTING_DOWN');
    expect(splitDuration(computeRemainingMs(targetAt, futureNow))).toEqual({
      days: '02',
      hours: '03',
      minutes: '04',
      seconds: '05',
    });

    // Exact expiry: clamps at 00:00:00:00 and waits for Chico
    expect(deriveMysteryState({ targetAt, released: false }, targetMs)).toBe('AWAITING_CHICO');
    expect(splitDuration(computeRemainingMs(targetAt, targetMs))).toEqual({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
    });

    // Past expiry: still clamped at 0 and still sealed until released === true
    expect(deriveMysteryState({ targetAt, released: false }, targetMs + 3600_000)).toBe('AWAITING_CHICO');
    expect(splitDuration(computeRemainingMs(targetAt, targetMs + 3600_000))).toEqual({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
    });
  });

  it('unlocks only when released === true at or after targetAt, and respects clock changes', () => {
    const targetAt = '2026-12-20T23:11:00+08:00';
    const targetMs = Date.parse(targetAt);

    expect(deriveMysteryState({ targetAt, released: true }, targetMs)).toBe('RELEASED');
    expect(deriveMysteryState({ targetAt, released: true, archived: true }, targetMs)).toBe('ARCHIVED');
    // Clock moved backwards before targetAt -> re-seals
    expect(deriveMysteryState({ targetAt, released: true }, targetMs - 5000)).toBe('COUNTING_DOWN');
  });

  it('formats appointment in Asia/Manila PHT regardless of local timezone', () => {
    const formatted = formatManilaAppointment('2026-12-20T23:11:00+08:00');
    expect(formatted).toContain('December 20, 2026');
    expect(formatted).toContain('11:11 PM');
    expect(formatted).toContain('PHT');
  });
});
