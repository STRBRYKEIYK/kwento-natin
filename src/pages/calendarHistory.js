import { validCalendarDate } from '../../functions/src/shared/calendar-state.js';
import { statusOf } from '../../functions/src/shared/dates-core.js';

// Photo albums record days together independently of scheduler plans.
export function mergeCalendarMemories(current = {}, entries = []) {
  const map = Array.isArray(current) ? {} : { ...current };
  const list = Array.isArray(current) ? [...current, ...entries] : entries;
  for (const entry of list) {
    const iso = entry?.iso || entry?.date;
    if (!validCalendarDate(iso)) continue;
    const previous = map[iso] || {};
    map[iso] = {
      ...previous,
      iso,
      label: entry.label || previous.label || iso,
      blurb: entry.blurb || entry.desc || entry.place || previous.blurb || '',
      href: `/menu/petsa?date=${encodeURIComponent(iso)}`,
    };
  }
  return map;
}

export function pastCalendarDays(plans, memories, today) {
  const days = new Map();
  for (const memory of Object.values(memories || {})) {
    if (validCalendarDate(memory?.iso) && memory.iso <= today) days.set(memory.iso, { iso: memory.iso, key: 'history-' + memory.iso, memory, plans: [] });
  }
  for (const plan of plans || []) {
    if (!validCalendarDate(plan?.date) || plan.date >= today || statusOf(plan) !== 'confirmed') continue;
    const day = days.get(plan.date) || { iso: plan.date, key: 'history-' + plan.date, memory: null, plans: [] };
    day.plans.push(plan); days.set(plan.date, day);
  }
  return [...days.values()].sort((a, b) => b.iso.localeCompare(a.iso));
}

export function petsaIndexFromSearch(albums, search) {
  const params = search instanceof URLSearchParams ? search : new URLSearchParams(search);
  const date = params.get('date');
  if (date !== null) return validCalendarDate(date) ? albums.findIndex(album => album.date === date) : -1;
  const d = params.get('d');
  if (d === null || !/^\d+$/.test(d)) return -1;
  const index = Number(d);
  return index < albums.length ? index : -1;
}
