import { describe, expect, it } from 'vitest';
import { TARGET_TIMESTAMP_ISO, TARGET_TIMESTAMP_MS } from '../config/experienceConfig.js';
import {
  EXPERIENCE_STATES,
  computeCountdown,
  deriveExperienceState,
  padTwo,
} from '../state/experienceStateMachine.js';

describe('New Year 2027 countdown & state machine', () => {
  it('anchors strictly to January 1, 2027 12:00 AM Philippine Standard Time', () => {
    expect(TARGET_TIMESTAMP_ISO).toBe('2027-01-01T00:00:00+08:00');
    expect(TARGET_TIMESTAMP_MS).toBe(Date.parse('2026-12-31T16:00:00Z'));
    expect(TARGET_TIMESTAMP_MS).toBe(1798732800000);
  });

  it('computes days, hours, minutes, and seconds accurately across milestones', () => {
    const moreThanDay = computeCountdown(Date.parse('2026-12-30T22:59:59+08:00'));
    expect(moreThanDay.days).toBe(1);
    expect(moreThanDay.hours).toBe(1);
    expect(moreThanDay.minutes).toBe(0);
    expect(moreThanDay.seconds).toBe(1);
    expect(moreThanDay.isFinalFiveMinutes).toBe(false);
    expect(moreThanDay.isMidnightReached).toBe(false);

    const elevenEleven = computeCountdown(Date.parse('2026-12-31T23:11:00+08:00'));
    expect(elevenEleven.days).toBe(0);
    expect(elevenEleven.hours).toBe(0);
    expect(elevenEleven.minutes).toBe(49);
    expect(elevenEleven.seconds).toBe(0);
    expect(elevenEleven.isFinalFiveMinutes).toBe(false);

    const finalFive = computeCountdown(Date.parse('2026-12-31T23:55:00+08:00'));
    expect(finalFive.isFinalFiveMinutes).toBe(true);
    expect(finalFive.isFinalMinute).toBe(false);

    const finalMin = computeCountdown(Date.parse('2026-12-31T23:59:00+08:00'));
    expect(finalMin.isFinalMinute).toBe(true);
    expect(finalMin.isFinalTenSeconds).toBe(false);

    const finalTen = computeCountdown(Date.parse('2026-12-31T23:59:50+08:00'));
    expect(finalTen.totalSeconds).toBe(10);
    expect(finalTen.isFinalTenSeconds).toBe(true);
    expect(finalTen.isMidnightReached).toBe(false);

    const midnight = computeCountdown(Date.parse('2027-01-01T00:00:00+08:00'));
    expect(midnight.remainingMs).toBe(0);
    expect(midnight.totalSeconds).toBe(0);
    expect(midnight.isMidnightReached).toBe(true);

    const post = computeCountdown(Date.parse('2027-01-01T02:30:00+08:00'));
    expect(post.remainingMs).toBe(0);
    expect(post.isMidnightReached).toBe(true);
  });

  it('derives all ten explicit experience states deterministically', () => {
    const pre = computeCountdown(Date.parse('2026-12-31T23:20:00+08:00'));
    const fMin = computeCountdown(Date.parse('2026-12-31T23:59:30+08:00'));
    const fTen = computeCountdown(Date.parse('2026-12-31T23:59:55+08:00'));
    const post = computeCountdown(Date.parse('2027-01-01T00:05:00+08:00'));

    expect(deriveExperienceState({ introComplete: false, activeAct: 'act-1', countdown: pre })).toBe(EXPERIENCE_STATES.INTRODUCTION);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-3', countdown: pre })).toBe(EXPERIENCE_STATES.MEMORY_EXPLORATION);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-5', countdown: pre })).toBe(EXPERIENCE_STATES.PRE_MIDNIGHT);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-5', countdown: fMin })).toBe(EXPERIENCE_STATES.FINAL_MINUTE);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-5', countdown: fTen })).toBe(EXPERIENCE_STATES.FINAL_TEN_SECONDS);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-6', countdown: post, isTransitionPlaying: true })).toBe(EXPERIENCE_STATES.MIDNIGHT_TRANSITION);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-5', countdown: post })).toBe(EXPERIENCE_STATES.POST_MIDNIGHT);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-7', countdown: post, hasOpenedNewYearLetter: true })).toBe(EXPERIENCE_STATES.NEW_YEAR_LETTER);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-8', countdown: post })).toBe(EXPERIENCE_STATES.FUTURE_CHAPTER);
    expect(deriveExperienceState({ introComplete: true, activeAct: 'act-10', countdown: post })).toBe(EXPERIENCE_STATES.FINAL_SCENE);
  });

  it('formats countdown numerals with leading zeros', () => {
    expect(padTwo(0)).toBe('00');
    expect(padTwo(7)).toBe('07');
    expect(padTwo(42)).toBe('42');
    expect(padTwo(-3)).toBe('00');
  });
});
