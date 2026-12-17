import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DoomsdayDatePage from './DoomsdayDatePage.jsx';

describe('DoomsdayDatePage 11:11 movie invite', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn(async (url, init) => {
      if (!init || init.method === undefined || init.method === 'GET') {
        return {
          ok: true,
          json: async () => ({ ok: true, booking: null }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          ok: true,
          booking: {
            movie: 'Avengers: Doomsday',
            calendarPlanId: 'avengers-doomsday-2026',
            branchId: 'sm-marikina',
            branchName: 'SM City Marikina',
            area: 'Marcos Hwy, Calumpang, Marikina',
            format: 'Standard 2D',
            cinemaScreen: 'Cinema 3',
            date: '2026-12-20',
            time: '7:30 PM',
            seats: 'J-8 & J-9',
            seatZone: 'back',
            note: 'Cheese popcorn!',
            revision: 1,
          },
          calendarPlanId: 'avengers-doomsday-2026',
          calendarSynced: true,
          notified: true,
          updated: false,
        }),
      };
    });
    vi.stubGlobal('fetch', fetchMock);
  });

  function renderPage() {
    return render(
      <MemoryRouter initialEntries={['/doomsday-date/']}>
        <DoomsdayDatePage />
      </MemoryRouter>,
    );
  }

  it('renders invite copy, S Maison callback, SM Cinema live link, branch search, and ticket preview', async () => {
    renderPage();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/date/api/doomsday', expect.any(Object)));

    expect(screen.getByRole('heading', { level: 1, name: 'AVENGERS: DOOMSDAY' })).toBeInTheDocument();
    expect(screen.getByText(/S Maison Director’s Club/i)).toBeInTheDocument();
    expect(screen.getAllByText(/E-8 & E-7/i).length).toBeGreaterThanOrEqual(1);

    const liveLink = screen.getByRole('link', { name: /Buksan ang Live SM Cinema/i });
    expect(liveLink).toHaveAttribute('href', 'https://www.smcinema.com/');
    expect(liveLink).toHaveAttribute('target', '_blank');

    expect(screen.getByLabelText(/Preview ng ating Avengers: Doomsday movie tickets/i)).toBeInTheDocument();

    // Filter to Rizal and search for Marikina
    fireEvent.click(screen.getByRole('tab', { name: 'Malapit sa Rizal' }));
    expect(screen.getByRole('button', { name: /SM City Masinag/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /S Maison at Conrad Manila/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Maghanap ng branch/i), {
      target: { value: 'Marikina' },
    });
    expect(screen.getByRole('button', { name: /SM City Marikina/i })).toBeInTheDocument();
  });

  it('prevents submission when seats are blank and focuses validation feedback', async () => {
    renderPage();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: /I-lock ang Movie Date Natin/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/Ilagay muna ang napiling upuan/i);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('submits branch, format, date, time, seats, and renders locked-in celebration with calendar links', async () => {
    renderPage();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: /SM City Marikina/i }));
    fireEvent.click(screen.getByRole('button', { name: /Standard 2D/i }));
    fireEvent.change(screen.getByLabelText(/O pumili ng ibang petsa sa calendar/i), {
      target: { value: '2026-12-20' },
    });
    fireEvent.click(screen.getByRole('button', { name: '7:30 PM' }));
    fireEvent.change(screen.getByPlaceholderText(/Hal\. Director's Club 1/i), {
      target: { value: 'Cinema 3' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Hal\. E-8 & E-7/i), {
      target: { value: 'J-8 & J-9' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Popcorn \+ cheese flavor/i), {
      target: { value: 'Cheese popcorn!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /I-lock ang Movie Date Natin/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    const [, postInit] = fetchMock.mock.calls[1];
    expect(postInit.method).toBe('POST');
    const sent = JSON.parse(postInit.body);
    expect(sent.branchId).toBe('sm-marikina');
    expect(sent.branchName).toBe('SM City Marikina');
    expect(sent.format).toBe('Standard 2D');
    expect(sent.cinemaScreen).toBe('Cinema 3');
    expect(sent.date).toBe('2026-12-20');
    expect(sent.time).toBe('7:30 PM');
    expect(sent.seats).toBe('J-8 & J-9');
    expect(sent.note).toBe('Cheese popcorn!');

    expect(await screen.findByText(/LOCKED IN NA ANG MOVIE DATE NATIN!/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Add to Google Calendar/i })).toHaveAttribute(
      'href',
      '/date/api/cal?id=avengers-doomsday-2026&f=google',
    );
    expect(screen.getByRole('link', { name: /Tingnan sa Date Calendar/i })).toHaveAttribute(
      'href',
      '/date/?open=dates&id=avengers-doomsday-2026',
    );
    expect(screen.getByText(/Na-notify na si Chico sa Telegram/i)).toBeInTheDocument();
  });

  it('loads existing saved booking on mount and supports switching to edit mode', async () => {
    fetchMock.mockImplementationOnce(async () => ({
      ok: true,
      json: async () => ({
        ok: true,
        booking: {
          movie: 'Avengers: Doomsday',
          calendarPlanId: 'avengers-doomsday-2026',
          branchId: 's-maison',
          branchName: 'S Maison at Conrad Manila',
          area: 'Seaside Blvd, Pasay',
          format: "Director's Club",
          cinemaScreen: "Director's Club 1",
          date: '2026-12-22',
          time: '4:30 PM',
          seats: 'E-8 & E-7',
          seatZone: 'back',
          revision: 1,
        },
      }),
    }));

    renderPage();

    expect(await screen.findByText(/LOCKED IN NA ANG MOVIE DATE NATIN!/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /I-update ang Movie Date Natin/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /I-edit \/ Palitan ang Napili/i }));
    expect(screen.getByRole('button', { name: /I-update ang Movie Date Natin/i })).toBeInTheDocument();
    expect(screen.getByDisplayValue('E-8 & E-7')).toBeInTheDocument();
  });
});
