import { describe, expect, it } from 'vitest';
import { clockState, DAY_TARGET, SECRET_TARGET, SCREENING_TARGET, EVENT_END, remaining, synchronizedNow } from './time.js';
import { SHOWTIME, BOOKING } from '../naka-reserve/content.js';
import { EVENT, CHAPTERS } from './content.js';

describe('the two Manila event clocks', () => {
  it('shows the exact 11:11 reveal durations independently', () => {
    const state = clockState(Date.parse('2026-12-21T23:11:00+08:00'));
    expect(state.day).toEqual({ days: 1, hours: 11, minutes: 49, seconds: 0, totalSeconds: 128940 });
    expect(state.secret).toEqual({ days: 1, hours: 14, minutes: 49, seconds: 0, totalSeconds: 139740 });
    expect(state.secretReady).toBe(false);
    expect(state.screening).toEqual({ days: 1, hours: 15, minutes: 34, seconds: 0, totalSeconds: 142440 });
    expect(state.phase).toBe('countdown');
  });
  it('flips secretReady at 2:00 PM PHT independently of the 11:00 AM and 2:45 PM clocks', () => {
    expect(SECRET_TARGET).toBe(Date.parse('2026-12-23T06:00:00Z'));
    expect(clockState(SECRET_TARGET - 1).secretReady).toBe(false);
    expect(clockState(SECRET_TARGET - 1).secret.totalSeconds).toBe(1);
    const unlocked = clockState(SECRET_TARGET);
    expect(unlocked.secretReady).toBe(true);
    expect(unlocked.secret.totalSeconds).toBe(0);
    expect(unlocked.screening).toMatchObject({ days: 0, hours: 0, minutes: 45, seconds: 0 });
    expect(unlocked.phase).toBe('date-day');
  });
  it('changes the first clock at Manila 11:00 AM and keeps the screening clock running', () => {
    expect(clockState(DAY_TARGET - 1000).day.totalSeconds).toBe(1);
    expect(clockState(DAY_TARGET - 1).phase).toBe('countdown');
    expect(clockState(DAY_TARGET).phase).toBe('date-day');
    expect(clockState(DAY_TARGET).day.totalSeconds).toBe(0);
    expect(clockState(DAY_TARGET).screening).toMatchObject({ days: 0, hours: 3, minutes: 45, seconds: 0 });
  });
  it('clamps elapsed clocks and never asserts an actual arrival', () => {
    expect(clockState(SCREENING_TARGET - 1).phase).toBe('date-day');
    expect(clockState(SCREENING_TARGET).phase).toBe('showtime');
    expect(clockState(EVENT_END + 1).phase).toBe('memory');
    expect(clockState(EVENT_END + 1).screening.totalSeconds).toBe(0);
  });
  it('uses explicit instants independent of the device timezone', () => {
    expect(DAY_TARGET).toBe(Date.parse('2026-12-23T03:00:00Z'));
    expect(SCREENING_TARGET).toBe(Date.parse(SHOWTIME));
    expect(EVENT.seats).toEqual(BOOKING.seats);
    expect(clockState(Date.parse('2026-12-21T10:11:00-05:00')).day).toEqual(clockState(Date.parse('2026-12-21T23:11:00+08:00')).day);
  });
  it('derives elapsed time after suspension rather than counting interval ticks', () => {
    const anchor = { serverNow: DAY_TARGET - 60000, monotonic: 100 };
    expect(synchronizedNow(anchor, 0, 60100)).toBe(DAY_TARGET);
    expect(synchronizedNow(null, 1234, 100)).toBe(1234);
    expect(synchronizedNow(anchor, 0, 50)).toBe(anchor.serverNow);
  });
  it('rejects invalid dates instead of rendering NaN', () => {
    expect(() => remaining(NaN, Date.now())).toThrow(TypeError);
    expect(() => remaining(DAY_TARGET, Infinity)).toThrow(TypeError);
  });
  it('keeps six grounded chapters and retrospective September/November labels', () => {
    expect(CHAPTERS.map(c => c.title)).toEqual(['THE PROMISE','THE INVITATION','TWO SEATS, FINALLY','DOOMSDAY GREEN','TWO MORE SLEEPS','THE CONVERGENCE']);
    expect(CHAPTERS[0].date).toContain('binalikan');
    expect(CHAPTERS[1].date).toContain('binalikan');
    expect(CHAPTERS[3].body).toContain('Ikaw ang nag-suggest');
    expect(CHAPTERS[3].note).toContain('ideas');
  });
});
