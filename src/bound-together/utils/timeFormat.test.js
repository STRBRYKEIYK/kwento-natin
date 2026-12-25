import { describe, it, expect } from 'vitest';
import { getCountdownParts, getJourneyProgress, pad2, parseRevealTimestamp } from './timeFormat.js';

describe('Bound Together timeFormat utilities', () => {
  const startIso = '2026-12-25T11:11:00+08:00';
  const targetIso = '2026-12-25T23:11:00+08:00';
  const startMs = parseRevealTimestamp(startIso);
  const targetMs = parseRevealTimestamp(targetIso);

  it('parses Philippine Standard Time (+08:00) accurately to UTC epoch ms', () => {
    expect(new Date(startMs).toISOString()).toBe('2026-12-25T03:11:00.000Z');
    expect(new Date(targetMs).toISOString()).toBe('2026-12-25T15:11:00.000Z');
    expect(targetMs - startMs).toBe(12 * 60 * 60 * 1000);
  });

  it('throws on invalid ISO timestamps', () => {
    expect(() => parseRevealTimestamp('not-a-date')).toThrow();
  });

  it('computes an exact 12-hour countdown at 11:11 AM PST', () => {
    const parts = getCountdownParts(startMs, targetMs);
    expect(parts.isUnlocked).toBe(false);
    expect(parts.showDays).toBe(false);
    expect(parts.hours).toBe(12);
    expect(parts.minutes).toBe(0);
    expect(parts.seconds).toBe(0);
  });

  it('hides days when less than 24 hours remain', () => {
    const nowMs = parseRevealTimestamp('2026-12-25T20:00:00+08:00');
    const parts = getCountdownParts(nowMs, targetMs);
    expect(parts.isUnlocked).toBe(false);
    expect(parts.showDays).toBe(false);
    expect(parts.days).toBe(0);
    expect(parts.hours).toBe(3);
    expect(parts.minutes).toBe(11);
    expect(parts.seconds).toBe(0);
  });

  it('shows days when 24 hours or more remain', () => {
    const nowMs = parseRevealTimestamp('2026-12-24T22:10:30+08:00');
    const parts = getCountdownParts(nowMs, targetMs);
    expect(parts.isUnlocked).toBe(false);
    expect(parts.showDays).toBe(true);
    expect(parts.days).toBe(1);
    expect(parts.hours).toBe(1);
    expect(parts.minutes).toBe(0);
    expect(parts.seconds).toBe(30);
  });

  it('computes the 12-hour journey progress accurately across all phases', () => {
    expect(getJourneyProgress(startMs - 60_000, startMs, targetMs)).toEqual({
      phase: 'pre-teaser',
      progressRatio: 0,
    });
    expect(getJourneyProgress(startMs, startMs, targetMs)).toEqual({
      phase: 'waiting',
      progressRatio: 0,
    });
    expect(getJourneyProgress(startMs + 6 * 60 * 60 * 1000, startMs, targetMs)).toEqual({
      phase: 'waiting',
      progressRatio: 0.5,
    });
    expect(getJourneyProgress(targetMs, startMs, targetMs)).toEqual({
      phase: 'unlocked',
      progressRatio: 1,
    });
  });

  it('unlocks cleanly at and after the exact reveal boundary', () => {
    expect(getCountdownParts(targetMs, targetMs).isUnlocked).toBe(true);
    expect(getCountdownParts(targetMs + 1000, targetMs).isUnlocked).toBe(true);
    expect(pad2(5)).toBe('05');
    expect(pad2(12)).toBe('12');
  });
});
