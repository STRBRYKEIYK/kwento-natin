import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../apps/date-scheduler/src/App.jsx';
import { CATEGORIES } from '../../apps/date-scheduler/src/data.js';
import { loadDates, sendAlert, acceptDate, cancelDate, markMissed, moveDate } from '../../apps/date-scheduler/src/saved.js';
import { loadCustomPlaces, saveCustomPlace, searchRealPlaces } from '../../apps/date-scheduler/src/places.js';

vi.mock('../../apps/date-scheduler/src/saved.js', () => ({
  getRole: () => 'chica', loadDates: vi.fn(), sendAlert: vi.fn(), acceptDate: vi.fn(), cancelDate: vi.fn(),
  markMissed: vi.fn((e, r) => ({ ...e, status: 'missed', statusNote: r })),
  moveDate: vi.fn((e, o) => ({ moved: { ...e, status: 'moved', movedTo: o.date, movedToTime: o.time, statusNote: o.statusNote }, next: null })),
  restoreDate: vi.fn(e => ({ ...e, status: 'confirmed' })),
  forgetPlanKey: vi.fn(), newPlanId: () => 'new-plan', planKey: () => 'new-plan', saveDate: vi.fn(), entryFrom: vi.fn(),
  slot: x => `${x.date}|${x.place}`, statusOf: x => x.status || 'confirmed', isCancelled: x => x.status === 'cancelled',
}));

vi.mock('../../apps/date-scheduler/src/places.js', () => ({
  readCachedPlaces: () => [],
  loadCustomPlaces: vi.fn(async () => []),
  saveCustomPlace: vi.fn(async p => ({ ok: true, place: { ...p, id: 'cp-test-1', custom: true }, places: [{ ...p, id: 'cp-test-1', custom: true }] })),
  removeCustomPlace: vi.fn(async () => ({ ok: true, places: [] })),
  searchRealPlaces: vi.fn(async () => [{ name: '1919 Grand Cafe', area: 'Binondo, Manila', address: '117 Juan Luna St, Binondo, Manila', lat: 14.5981, lng: 120.9746, zone: 'metro', mapUrl: 'https://www.google.com/maps/search/?api=1&query=14.5981%2C120.9746' }]),
  resolveRealMapLink: vi.fn(async () => null),
  looksLikeMapUrl: () => false,
}));

beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn(query => ({ matches: query.includes('reduced-motion'), media: query, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.useFakeTimers({toFake:['Date']}); vi.setSystemTime(new Date('2026-11-29T04:00:00Z'));
  vi.clearAllMocks(); loadDates.mockResolvedValue({ all:[], state:'synced', pending:0 });
});
afterEach(() => { vi.useRealTimers(); history.replaceState(null,'','/'); });

describe('calendar to scheduler navigation', () => {
  it('keeps the selected day through vibe/place selection and provides the safe return link', async () => {
    history.replaceState(null,'','/date/?date=2026-12-09&month=2027-01&from=calendar');
    const {container} = render(<App />);
    const category = CATEGORIES[0];
    await waitFor(() => expect(container.querySelector(`#cat-${category.id}`)).toBeInTheDocument());
    fireEvent.click(container.querySelector(`#cat-${category.id}`));
    const placeId = category.places[0].id;
    await waitFor(() => expect(container.querySelector(`#pl-${placeId}`)).toBeInTheDocument());
    fireEvent.click(container.querySelector(`#pl-${placeId}`));
    fireEvent.click(screen.getAllByRole('button',{name:/Continue/i}).find(button => !button.disabled));
    await screen.findByText('Lock in the time');
    expect(screen.getByRole('button',{name:'Wednesday, December 9, 2026'})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByRole('link',{name:/Balik sa kalendaryo/})).toHaveAttribute('href','/?calendar=2026-12-09&month=2027-01');
    expect(sendAlert).not.toHaveBeenCalled();
  });

  it('reveals and focuses an exact past plan beyond the old five-record limit without mutating it', async () => {
    const all = Array.from({length:9},(_,i) => ({id:`old-${i}`,date:`2026-11-${String(1+i).padStart(2,'0')}`,place:`Cafe ${i}`,time:'1:00 PM',status:'confirmed'}));
    loadDates.mockResolvedValue({all,state:'synced',pending:0});
    history.replaceState(null,'','/date/?open=dates&id=old-0&date=2026-11-01&month=2026-11&from=calendar');
    const {container} = render(<App />);
    await waitFor(() => expect(container.querySelector('[data-plan-id="old-0"]')).toHaveFocus());
    expect(container.querySelector('[data-plan-id="old-0"]')).toHaveTextContent('Cafe 0');
    expect(acceptDate).not.toHaveBeenCalled(); expect(cancelDate).not.toHaveBeenCalled(); expect(sendAlert).not.toHaveBeenCalled();
  });

  it('explains an unavailable or cancelled id instead of silently selecting another plan', async () => {
    loadDates.mockResolvedValue({all:[{id:'cancelled-plan',date:'2026-12-01',place:'Gone',status:'cancelled'}],state:'synced',pending:0});
    history.replaceState(null,'','/date/?open=dates&id=cancelled-plan&date=2026-12-01&from=calendar');
    const {container} = render(<App />);
    await screen.findByText(/Hindi makita ang piniling plano/);
    expect(container.querySelector('[data-plan-id]')).toBeNull();
    expect(sendAlert).not.toHaveBeenCalled();
  });

  it('searches and saves a real place with an embedded map attached and lets past dates be marked di natuloy or na-move', async () => {
    history.replaceState(null, '', '/date/?date=2026-12-10&from=calendar');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('#cat-food')).toBeInTheDocument());
    fireEvent.click(container.querySelector('#cat-food'));
    await screen.findByText(/Maghanap sa mapa/i);
    fireEvent.click(screen.getByText(/Maghanap sa mapa/i));
    fireEvent.change(screen.getByLabelText(/Hanapin ang totoong lugar/i), { target: { value: '1919 Grand Cafe' } });
    fireEvent.click(screen.getByRole('button', { name: 'Hanapin' }));
    await screen.findByText('1919 Grand Cafe');
    expect(searchRealPlaces).toHaveBeenCalledWith('1919 Grand Cafe');
    fireEvent.click(screen.getByText('1919 Grand Cafe'));
    expect(screen.getByTitle('Mapa ng 1919 Grand Cafe').getAttribute('src')).toContain('14.5981%2C120.9746');
    fireEvent.click(screen.getByRole('button', { name: /I-save at gamitin/i }));
    await waitFor(() => expect(saveCustomPlace).toHaveBeenCalled());
    expect(loadCustomPlaces).toHaveBeenCalled();
  });

  it('marks a past plan as di natuloy from Our dates', async () => {
    const pastEntry = { id: 'ava-past', date: '2026-11-28', place: 'Hotel Ava', time: '10:00 AM', status: 'confirmed' };
    loadDates.mockResolvedValue({ all: [pastEntry], state: 'synced', pending: 0 });
    history.replaceState(null, '', '/date/?open=dates');
    render(<App />);
    await screen.findByText('Hotel Ava');
    fireEvent.click(screen.getByRole('button', { name: 'Di natuloy' }));
    fireEvent.click(screen.getByRole('button', { name: 'I-marka: Di natuloy' }));
    await waitFor(() => expect(markMissed).toHaveBeenCalledWith(pastEntry, ''));
    expect(moveDate).not.toHaveBeenCalled();
  });
});
