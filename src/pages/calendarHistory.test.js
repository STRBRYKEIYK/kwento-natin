import { describe, expect, it } from 'vitest';
import { mergeCalendarMemories, pastCalendarDays, petsaIndexFromSearch } from './calendarHistory.js';

describe('past calendar days', () => {
  it('keeps every album date even when the scheduler has only recent plans', () => {
    const albums = [{date:'2026-08-06',label:'First date'},{date:'2026-09-11',label:'Monthsary'},{date:'2026-11-17',place:'Binondo'}];
    const memories = mergeCalendarMemories({},albums);
    const history = pastCalendarDays([{id:'recent',date:'2026-11-28',status:'confirmed'}],memories,'2026-11-29');
    expect(history.map(day => day.iso)).toEqual(['2026-11-28','2026-11-17','2026-09-11','2026-08-06']);
    expect(history.at(-1).memory.href).toBe('/menu/petsa?date=2026-08-06');
  });
  it('groups the same day once, without presenting expired proposals or cancelled plans as dates that happened', () => {
    const plans = [
      {id:'one',date:'2026-11-17',status:'confirmed'}, {id:'two',date:'2026-11-17',status:'confirmed'},
      {id:'pending',date:'2026-11-16',status:'proposed'}, {id:'cancelled',date:'2026-11-15',status:'cancelled'},
      {id:'future',date:'2026-12-01',status:'confirmed'},
    ];
    const history = pastCalendarDays(plans,mergeCalendarMemories({},[{date:'2026-11-17'}]),'2026-11-29');
    expect(history).toHaveLength(1); expect(history[0].plans).toHaveLength(2); expect(history[0].memory).toBeTruthy();
  });
  it('merges cloud and uploaded memories without removing fallback dates and ignores invalid dates', () => {
    const map = mergeCalendarMemories([{iso:'2026-08-06',label:'First date'}],[{date:'2026-11-20',desc:'New album'},{date:'2026-02-30'},{date:null}]);
    expect(Object.keys(map)).toEqual(['2026-08-06','2026-11-20']);
    expect(map['2026-11-20'].href).toBe('/menu/petsa?date=2026-11-20');
  });
  it('opens the exact date after albums reorder while retaining existing index links', () => {
    const albums = [{date:'2026-11-17'},{date:'2026-08-06'}];
    expect(petsaIndexFromSearch(albums,'?date=2026-08-06')).toBe(1);
    expect(petsaIndexFromSearch(albums,'?d=0')).toBe(0);
    expect(petsaIndexFromSearch(albums,'?date=2026-11-20&d=0')).toBe(-1);
    expect(petsaIndexFromSearch(albums,'?d=99')).toBe(-1);
  });
});
