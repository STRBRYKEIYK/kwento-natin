import { describe, expect, it } from 'vitest';
import { calendarDaysUntil, calendarLinkContext, libraryReturnUrl, manilaToday, schedulerLink, validCalendarDate } from '../../functions/src/shared/calendar-state.js';

describe('the shared Philippine calendar day and navigation', () => {
  it('changes day at Philippine midnight, independently of the device timezone', () => {
    expect(manilaToday(Date.parse('2026-11-29T15:59:59Z'))).toBe('2026-11-29');
    const midnight = Date.parse('2026-11-29T16:00:00Z');
    expect(manilaToday(midnight)).toBe('2026-11-30');
    expect(calendarDaysUntil('2026-12-01', midnight)).toBe(1);
    expect(calendarDaysUntil('2026-11-29', midnight)).toBe(-1);
  });
  it('validates real dates, including leap days and year boundaries', () => {
    expect(validCalendarDate('2028-02-29')).toBe(true);
    expect(validCalendarDate('2026-02-29')).toBe(false);
    expect(validCalendarDate('2026-04-31')).toBe(false);
    expect(validCalendarDate('2026-13-01')).toBe(false);
    expect(calendarDaysUntil('2027-01-01', Date.parse('2026-12-30T16:00:00Z'))).toBe(1);
  });
  it('round trips a selected plan, day and viewed month without arbitrary return URLs', () => {
    const link = schedulerLink({ date: '2026-12-06', id: 'plan-123', month: '2027-01' });
    const context = calendarLinkContext(new URL(link, 'https://example.test').search);
    expect(context).toEqual({ date: '2026-12-06', id: 'plan-123', month: '2027-01', fromCalendar: true });
    expect(libraryReturnUrl(context)).toBe('/?calendar=2026-12-06&month=2027-01');
    expect(calendarLinkContext('?date=2026-02-30&id=%22%3E%3Cscript%3E&month=2026-99&return=https://evil.test')).toEqual({ date: '', id: '', month: '', fromCalendar: false });
  });
});
