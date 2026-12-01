import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LibraryPage from './LibraryPage.jsx';
import { DATE_KEY, SYNC_EVENT } from '../../functions/src/shared/date-sync.js';
import { PETSA_DATES } from './libraryData.js';
import { getDocs } from 'firebase/firestore';

vi.mock('../firebase.js', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({ collection: vi.fn(), orderBy: vi.fn(), query: vi.fn(), getDocs: vi.fn(async () => ({ forEach() {} })) }));
vi.mock('../library/LibraryLayout.jsx', () => ({ LibraryLayout: ({ children }) => children }));
vi.mock('../library/Ticker.jsx', () => ({ Ticker: () => null }));

const entry = (extra = {}) => ({ id:'plan-one', date:'2026-12-02', place:'Confirmed cafe', time:'1:00 PM', status:'confirmed', savedAt:100, ...extra });
const ok = value => ({ ok:true, json:async () => value });
let remote;
beforeEach(() => {
  vi.useFakeTimers({ toFake:['Date'] }); vi.setSystemTime(new Date('2026-11-29T04:00:00Z'));
  history.replaceState(null,'','/'); remote = [];
  vi.stubGlobal('fetch', vi.fn(async (_url, options = {}) => {
    if (options.method === 'POST') return ok({ ok:true });
    return ok({ ok:true, enabled:true, dates:remote });
  }));
});
import { afterEach } from 'vitest';
afterEach(() => { vi.useRealTimers(); history.replaceState(null,'','/'); });

describe('Library calendar interactions', () => {
  it('separates proposals from the countdown and retains month, agenda and focus on refresh', async () => {
    remote = [entry(), entry({ id:'proposal', date:'2026-11-30', place:'Pending cafe', status:'proposed' })];
    const { container } = render(<LibraryPage />);
    const host = container.querySelector('.calwrap');
    await waitFor(() => expect(host.querySelector('.cal-next')).toHaveTextContent('Confirmed cafe'));
    expect(host.querySelector('.cal-invite')).toHaveTextContent('MAY BAGONG YAYA');
    const picker = within(host).getByLabelText('Pumili ng buwan at taon');
    fireEvent.change(picker, { target:{ value:'2026-12' } });
    expect(host.querySelector('.cal-agenda-head')).toHaveTextContent('DISYEMBRE');
    expect(host.querySelector('.cal-list')).not.toHaveTextContent('Pending cafe');
    const day = host.querySelector('[data-iso="2026-12-08"]'); day.focus();
    act(() => window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail:{ remote, pending:0, state:'synced', lastSyncedAt:1 } })));
    expect(picker.value).toBe('2026-12');
    expect(document.activeElement).toHaveAttribute('data-iso','2026-12-08');
    fireEvent.click(within(host).getByRole('button',{ name:'NGAYON' }));
    expect(picker.value).toBe('2026-11');
  });

  it('opens an empty day with its planning context and links saved plans by exact id', async () => {
    remote = [entry()]; const {container} = render(<LibraryPage />); const host = container.querySelector('.calwrap');
    await waitFor(() => expect(host.querySelector('.cal-next')).toHaveTextContent('Confirmed cafe'));
    fireEvent.change(within(host).getByLabelText('Pumili ng buwan at taon'),{target:{value:'2026-12'}});
    fireEvent.click(host.querySelector('[data-iso="2026-12-08"]'));
    let dialog = screen.getByRole('dialog',{name:'Detalye ng araw'});
    expect(within(dialog).getByRole('link',{name:'MAG-YAYA NG DATE'})).toHaveAttribute('href','/date/?date=2026-12-08&month=2026-12&from=calendar');
    act(() => window.dispatchEvent(new CustomEvent(SYNC_EVENT,{detail:{remote,pending:0,state:'synced',lastSyncedAt:1}})));
    fireEvent.click(within(dialog).getByRole('button',{name:'BALIK'}));
    expect(document.activeElement).toHaveAttribute('data-iso','2026-12-08');
    fireEvent.click(host.querySelector('[data-iso="2026-12-02"]'));
    dialog = screen.getByRole('dialog',{name:'Detalye ng araw'});
    expect(within(dialog).getByRole('link',{name:'BAGUHIN ANG PLANONG ITO'}).getAttribute('href')).toContain('open=dates&id=plan-one&date=2026-12-02');
  });

  it('preserves a memory draft while syncing and restores calendar return context', async () => {
    remote = [entry({ date:'2026-11-27' })];
    history.replaceState(null,'','/?calendar=2026-11-27&month=2026-11');
    localStorage.setItem(DATE_KEY,JSON.stringify(remote));
    render(<LibraryPage />);
    const dialog = screen.getByRole('dialog',{name:'Detalye ng araw'});
    const note = within(dialog).getByRole('textbox',{name:'Isulat ang alaala ng date natin'});
    fireEvent.change(note,{target:{value:'Keep this unfinished memory'}}); note.focus();
    act(() => window.dispatchEvent(new CustomEvent(SYNC_EVENT,{detail:{ remote, pending:0,state:'synced',lastSyncedAt:1 }})));
    expect(note).toHaveValue('Keep this unfinished memory'); expect(note).toHaveFocus();
    await waitFor(() => expect(fetch).toHaveBeenCalled());
  });

  it('does not duplicate calendar controls under React strict effects', async () => {
    const { StrictMode } = await import('react');
    const { container } = render(<StrictMode><LibraryPage /></StrictMode>);
    await waitFor(() => expect(container.querySelector('.calwrap .cal-sync')).toHaveTextContent('NA-SYNC'));
    expect(container.querySelectorAll('.calwrap .cal')).toHaveLength(1);
  });

  it('recovers an initially unsynced memory and retries a replaced server id without losing the note', async () => {
    const local = entry({ id:'local-plan',date:'2026-11-27' });
    localStorage.setItem(DATE_KEY,JSON.stringify([local]));
    history.replaceState(null,'','/?calendar=2026-11-27&month=2026-11');
    let ready = false, posts = 0;
    fetch.mockImplementation(async (url, options = {}) => {
      if (url.includes('/memory')) {
        posts++;
        if (posts === 1) return { status:404, json:async () => ({ok:false}) };
        return { status:200,json:async () => ({ok:true,entry:{...local,id:'server-second',savedAt:500,mem:{note:JSON.parse(options.body).note}}}) };
      }
      return ok({ ok:true, enabled:ready, dates:ready ? [{...local,id:posts ? 'server-second' : 'server-first',savedAt:400}] : [] });
    });
    render(<LibraryPage />);
    const dialog = screen.getByRole('dialog',{name:'Detalye ng araw'});
    const note = within(dialog).getByRole('textbox',{name:'Isulat ang alaala ng date natin'});
    fireEvent.change(note,{target:{value:'My note survives the retry'}});
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    ready = true;
    fireEvent.click(within(dialog).getByRole('button',{name:'I-SAVE ANG ALAALA'}));
    await within(dialog).findByText('NAI-SAVE NA ANG ALAALA NATIN.');
    expect(posts).toBe(2);
    expect(within(dialog).getByText('My note survives the retry')).toBeInTheDocument();
  });

  it('shows every existing photo-album date in history even offline and opens the exact memory', async () => {
    fetch.mockRejectedValue(new Error('offline'));
    const {container} = render(<LibraryPage />); const host = container.querySelector('.calwrap');
    fireEvent.click(within(host).getByRole('button',{name:'MGA NAKARAAN'}));
    expect(host.querySelector('.cal-agenda-head')).toHaveTextContent('11 ARAW');
    while (host.querySelector('.cal-more')) fireEvent.click(host.querySelector('.cal-more'));
    const keys = [...host.querySelectorAll('.cal-agenda-item')].map(button => button.getAttribute('data-focus-key'));
    expect(keys).toEqual(PETSA_DATES.map(day => 'history-'+day.iso).sort().reverse());
    fireEvent.click(host.querySelector('[data-focus-key="history-2026-08-06"]'));
    const dialog = screen.getByRole('dialog',{name:'Detalye ng araw'});
    expect(within(dialog).getByRole('link',{name:'TINGNAN ANG MGA LITRATO'})).toHaveAttribute('href','/menu/petsa?date=2026-08-06');
    expect(host.querySelector('.cal-m')).toHaveTextContent('AGOSTO');
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(fetch.mock.calls.some(([,options]) => options?.method === 'POST')).toBe(false);
  });

  it('includes cloud-only albums and uploads and deduplicates a day also stored as a plan', async () => {
    remote = [entry({date:'2026-11-17'}),entry({id:'recent',date:'2026-11-28'}),entry({id:'unaccepted',date:'2026-11-16',status:'proposed'})];
    vi.mocked(getDocs).mockResolvedValueOnce({forEach: callback => callback({data:() => ({date:'2026-11-20',label:'Uploaded memory'})})});
    fetch.mockImplementation(async url => url === '/date/api/albums' ? ok({ok:true,albums:[{date:'2026-08-20',label:'Cloud memory'}]}) : ok({ok:true,enabled:true,dates:remote}));
    const {container} = render(<LibraryPage />); const host = container.querySelector('.calwrap');
    fireEvent.click(within(host).getByRole('button',{name:'MGA NAKARAAN'}));
    await waitFor(() => expect(host.querySelector('.cal-agenda-head')).toHaveTextContent('14 ARAW'));
    while (host.querySelector('.cal-more')) fireEvent.click(host.querySelector('.cal-more'));
    expect(host.querySelectorAll('[data-focus-key="history-2026-11-17"]')).toHaveLength(1);
    expect(host.querySelector('[data-focus-key="history-2026-08-20"]')).toHaveTextContent('Cloud memory');
    expect(host.querySelector('[data-focus-key="history-2026-11-20"]')).toHaveTextContent('Uploaded memory');
    expect(host.querySelector('[data-focus-key="history-2026-11-28"]')).toHaveTextContent('NAKARAANG PLANO');
    expect(host.querySelector('[data-focus-key="history-2026-11-16"]')).toBeNull();
  });

  it('marks a past date as di natuloy or na-move with a real embedded map and creates the rescheduled date', async () => {
    remote = [entry({ id: 'ava-date', date: '2026-11-28', place: 'Hotel Ava', area: 'Malate, Manila', time: '10:00 AM', lat: 14.56889, lng: 120.98541, address: '1560 A. Mabini St, Malate, Manila' })];
    localStorage.setItem(DATE_KEY, JSON.stringify(remote));
    history.replaceState(null, '', '/?calendar=2026-11-28&month=2026-11');
    render(<LibraryPage />);
    const dialog = screen.getByRole('dialog', { name: 'Detalye ng araw' });

    // Real embedded map iframe with exact coordinates
    const mapFrame = within(dialog).getByTitle('Mapa ng Hotel Ava');
    expect(mapFrame.getAttribute('src')).toContain('14.56889%2C120.98541');
    expect(within(dialog).getByText('1560 A. Mabini St, Malate, Manila')).toBeInTheDocument();

    // Mark as DI NATULOY
    fireEvent.click(within(dialog).getByRole('button', { name: 'DI NATULOY' }));
    fireEvent.change(within(dialog).getByLabelText('Dahilan kung bakit di natuloy'), { target: { value: 'May biglaang lakad' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'I-MARKA: DI NATULOY' }));
    expect(within(dialog).getByText('NAMARKAHAN: DI NATULOY.')).toBeInTheDocument();
    expect(within(dialog).getByText('DAHILAN: May biglaang lakad')).toBeInTheDocument();
    expect(within(dialog).queryByText('ALAALA NG DATE NATIN')).toBeNull();

    // Move to a new date from the missed state
    fireEvent.click(within(dialog).getByRole('button', { name: 'I-MOVE SA IBANG ARAW' }));
    fireEvent.change(within(dialog).getByLabelText('Bagong petsa ng date'), { target: { value: '2026-12-05' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'I-MOVE ANG DATE' }));
    expect(within(dialog).getByText('NA-MOVE NA ANG DATE NATIN!')).toBeInTheDocument();

    // Jump straight to the new moved date
    fireEvent.click(within(dialog).getByRole('button', { name: 'TINGNAN ANG BAGONG PETSA' }));
    expect(within(dialog).getByText(/NA-MOVE MULA SA NOBYEMBRE 28/i)).toBeInTheDocument();
    expect(within(dialog).getByTitle('Mapa ng Hotel Ava').getAttribute('src')).toContain('14.56889%2C120.98541');
  });
});
