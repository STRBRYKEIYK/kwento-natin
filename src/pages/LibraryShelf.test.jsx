import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LibraryPage from './LibraryPage.jsx';

vi.mock('../firebase.js', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({ collection: vi.fn(), orderBy: vi.fn(), query: vi.fn(), getDocs: vi.fn(async () => ({ forEach() {} })) }));
vi.mock('../library/LibraryLayout.jsx', () => ({ LibraryLayout: ({ children }) => children }));
vi.mock('../library/Ticker.jsx', () => ({ Ticker: () => null }));

beforeEach(() => {
  history.replaceState(null, '', '/');
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ ok: true, enabled: true, dates: [] }) })));
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
});

afterEach(() => {
  history.replaceState(null, '', '/');
});

describe('Library bookshelf and index', () => {
  it('renders all six books on the shelf with the total count', () => {
    const { container } = render(<LibraryPage />);
    const spines = [...container.querySelectorAll('.spine')];
    expect(spines.map(el => el.getAttribute('data-book'))).toEqual([
      'liham', 'alaala', 'petsa', 'pangarap', 'lambing', 'regalo',
    ]);
    expect(container.querySelector('.shelf-note')).toHaveTextContent('6 LIBRO · 54 PAHINA');
  });

  it('opens the table of contents and turns to any indexed page when clicked', () => {
    history.replaceState(null, '', '/?book=alaala&p=0');
    const { container } = render(<LibraryPage />);
    const reader = container.querySelector('.reader');
    expect(reader).not.toHaveAttribute('hidden');
    expect(reader.querySelector('.rd-count')).toHaveTextContent('NILALAMAN');

    const rows = [...reader.querySelectorAll('.toc-row')];
    expect(rows.map(r => r.querySelector('.toc-title').textContent)).toEqual([
      'Ang Kwintas Natin',
      'Two Tickets, One Love Story',
      'Our Love Beyond the Frames',
      'Four Months, A Thousand Little Things',
      'Lutong May Pagmamahal',
      'KABISADO',
    ]);

    fireEvent.click(rows[1]);
    expect(reader.querySelector('.rd-count')).toHaveTextContent('PAHINA 2 / 6');
    const activeLeaf = [...reader.querySelectorAll('.leaf')].find(lf => !lf.hasAttribute('inert'));
    expect(activeLeaf.querySelector('h3')).toHaveTextContent('Two Tickets, One Love Story');
    expect(activeLeaf.querySelector('.pg-time')).toHaveTextContent('11:11');
    expect(activeLeaf.querySelector('.pg-stamp')).toHaveTextContent('NOV 30');

    fireEvent.click(within(reader).getByRole('button', { name: 'Susunod na pahina' }));
    fireEvent.click(within(reader).getByRole('button', { name: 'Susunod na pahina' }));
    const monthsaryLeaf = [...reader.querySelectorAll('.leaf')].find(lf => !lf.hasAttribute('inert'));
    expect(monthsaryLeaf.querySelector('h3')).toHaveTextContent('Four Months, A Thousand Little Things');
    fireEvent.click(within(reader).getByRole('button', { name: 'Susunod na pahina' }));
    fireEvent.click(within(reader).getByRole('button', { name: 'Susunod na pahina' }));
    fireEvent.click(within(reader).getByRole('button', { name: 'Susunod na pahina' }));
    expect(reader.querySelector('.rd-count')).toHaveTextContent('TAPOS NA');
    expect(within(reader).getByRole('button', { name: 'BALIK SA NILALAMAN' })).toBeInTheDocument();
  });

  it('resolves both legacy #sulat-3 links and current ?book=alaala&p=3 links', () => {
    history.replaceState(null, '', '/#sulat-3');
    const first = render(<LibraryPage />);
    expect(first.container.querySelector('.rd-title')).toHaveTextContent('ALAALA · 6 PAHINA');
    expect(first.container.querySelector('.rd-count')).toHaveTextContent('PAHINA 1 / 6');
    first.unmount();

    history.replaceState(null, '', '/?book=alaala&p=3');
    const second = render(<LibraryPage />);
    expect(second.container.querySelector('.rd-count')).toHaveTextContent('PAHINA 3 / 6');
    const activeLeaf = [...second.container.querySelectorAll('.leaf')].find(lf => !lf.hasAttribute('inert'));
    expect(activeLeaf.querySelector('h3')).toHaveTextContent('Our Love Beyond the Frames');
  });
});
