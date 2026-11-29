const DAY = 86400000;
const PH = 8 * 3600000;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
export const PLAN_ID = /^[a-zA-Z0-9_-]{1,40}$/;
const ID = PLAN_ID;

export function manilaToday(now = Date.now()) {
  return new Date(Number(now) + PH).toISOString().slice(0, 10);
}

export function validCalendarDate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

export function calendarDaysUntil(iso, now = Date.now()) {
  if (!validCalendarDate(iso)) return NaN;
  return (Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${manilaToday(now)}T00:00:00Z`)) / DAY;
}

export function validPlanDate(iso) {
  return validCalendarDate(iso) && Number(iso.slice(0, 4)) >= 2025 && Number(iso.slice(0, 4)) <= 2040;
}

export function calendarLinkContext(search = '') {
  const q = new URLSearchParams(search);
  const date = q.get('date') || q.get('calendar') || '';
  const month = q.get('month') || '';
  const id = q.get('id') || '';
  return {
    date: validPlanDate(date) ? date : '',
    month: MONTH.test(month) && validPlanDate(month + '-01') ? month : validPlanDate(date) ? date.slice(0, 7) : '',
    id: ID.test(id) ? id : '',
    fromCalendar: q.get('from') === 'calendar',
  };
}

export function schedulerLink({ date = '', id = '', month = '' } = {}) {
  const q = new URLSearchParams();
  if (ID.test(id)) { q.set('open', 'dates'); q.set('id', id); }
  if (validCalendarDate(date)) q.set('date', date);
  if (MONTH.test(month)) q.set('month', month);
  q.set('from', 'calendar');
  return `/date/?${q}`;
}

export function libraryReturnUrl({ date = '', month = '' } = {}) {
  const q = new URLSearchParams();
  if (validCalendarDate(date)) q.set('calendar', date);
  if (MONTH.test(month)) q.set('month', month);
  return q.size ? `/?${q}` : '/';
}
