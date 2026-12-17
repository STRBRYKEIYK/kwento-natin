import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DoomsdayDatePage from './DoomsdayDatePage.jsx';

describe('DoomsdayDatePage 11:11 movie invite & 4-step wizard', () => {
  let fetchMock;

  beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn());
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

  it('opens with the Will you have this movie date with me cover and dodges every No interaction', async () => {
    renderPage();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/date/api/doomsday', expect.any(Object)));

    expect(
      screen.getByRole('heading', { level: 1, name: /Will you have this movie date with me\?/i }),
    ).toBeInTheDocument();
    const gatePoster = screen.getByAltText('Avengers: Doomsday official theatrical poster');
    expect(gatePoster).toHaveAttribute('src', '/scenes/doomsday-official-poster.jpg');
    expect(screen.getByText(/S Maison/i)).toBeInTheDocument();
    expect(screen.getAllByText(/E-8 & E-7/i).length).toBeGreaterThanOrEqual(1);

    const noBtn = screen.getByRole('button', { name: /No/i });
    expect(noBtn).not.toHaveClass('is-dodging');
    expect(noBtn).toHaveAttribute('data-doom-active', 'false');

    fireEvent.mouseEnter(noBtn);
    expect(noBtn).toHaveClass('is-dodging');
    expect(noBtn).toHaveClass('is-doomed');
    expect(noBtn).toHaveAttribute('data-doom-active', 'true');
    expect(document.querySelector('.dm-doom-fx-layer')).toBeInTheDocument();
    expect(document.querySelector('.dm-doom-portal')).toBeInTheDocument();
    expect(document.querySelector('.dm-doom-bolt-svg')).toBeInTheDocument();

    const firstLeft = noBtn.style.left;
    const firstTop = noBtn.style.top;
    expect(firstLeft).toBeTruthy();
    expect(screen.getByText(/DOOM’S MAGIC!/i)).toBeInTheDocument();

    fireEvent.click(noBtn);
    expect({ left: noBtn.style.left, top: noBtn.style.top }).not.toEqual({
      left: firstLeft,
      top: firstTop,
    });
    expect(screen.getByText(/Pinigilan ni Doctor Doom/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /Will you have this movie date with me\?/i }),
    ).toBeInTheDocument();
  });

  it('enters Wizard Step 1 on YES, filters/picks branch & format, and advances to Step 2', async () => {
    renderPage();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: /YES, LET'S GO!/i }));

    expect(screen.getByText(/STEP 1 OF 4/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Saan tayo manonood\?/i })).toBeInTheDocument();
    expect(screen.getAllByAltText('Avengers: Doomsday official theatrical poster').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('tab', { name: 'Metro Manila' }));
    expect(screen.getByRole('button', { name: /S Maison at Conrad Manila/i })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Maghanap ng branch/i), {
      target: { value: 'Marikina' },
    });
    fireEvent.click(screen.getByRole('button', { name: /SM City Marikina/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Standard 2D' }));

    fireEvent.click(screen.getByRole('button', { name: /Next: Date & Time/i }));
    expect(screen.getByText(/STEP 2 OF 4/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Kailan at anong oras\?/i })).toBeInTheDocument();
  });

  it('walks through Date & Time (Step 2), validates Seats (Step 3), and locks in on Step 4', async () => {
    renderPage();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: /YES, LET'S GO!/i }));
    fireEvent.click(screen.getByRole('button', { name: /SM City Marikina/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Standard 2D' }));
    fireEvent.click(screen.getByRole('button', { name: /Next: Date & Time/i }));

    const liveLink = screen.getByRole('link', { name: /Buksan ang Live SM Cinema/i });
    expect(liveLink).toHaveAttribute('href', 'https://www.smcinema.com/');
    expect(liveLink).toHaveAttribute('target', '_blank');

    // Dec 24-27 chips are visibly marked Unavailable and disabled
    for (const dayText of ['Dec 24', 'Dec 25', 'Dec 26', 'Dec 27']) {
      const chip = screen.getByRole('button', { name: new RegExp(dayText) });
      expect(chip).toBeDisabled();
      expect(chip).toHaveTextContent(/Unavailable/i);
    }

    // Typing Dec 25 in the date input blocks advancing to Step 3
    fireEvent.change(screen.getByLabelText(/O pumili ng ibang petsa/i), {
      target: { value: '2026-12-25' },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/December 24–27/i);
    fireEvent.click(screen.getByRole('button', { name: /Next: Pick Seats/i }));
    expect(screen.getByText(/STEP 2 OF 4/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/O pumili ng ibang petsa/i), {
      target: { value: '2026-12-20' },
    });
    fireEvent.click(screen.getByRole('button', { name: '7:30 PM' }));
    fireEvent.click(screen.getByRole('button', { name: /Next: Pick Seats/i }));

    // Step 3: Seats
    expect(screen.getByText(/STEP 3 OF 4/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Saan tayo uupo\?/i })).toBeInTheDocument();

    // Try advancing with empty seats
    fireEvent.click(screen.getByRole('button', { name: /Next: Review Tickets/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Ilagay muna ang napiling upuan/i);

    fireEvent.change(screen.getByPlaceholderText(/Hal\. E-8 & E-7/i), {
      target: { value: 'J-8 & J-9' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Hal\. Director's Club 1/i), {
      target: { value: 'Cinema 3' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Next: Review Tickets/i }));

    // Step 4: Review & Lock In
    expect(screen.getByText(/STEP 4 OF 4/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Review & I-lock Na!/i })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Popcorn \+ cheese flavor/i), {
      target: { value: 'Cheese popcorn!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /I-lock ang Movie Date Natin/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    const [, postInit] = fetchMock.mock.calls[1];
    expect(postInit.method).toBe('POST');
    const sent = JSON.parse(postInit.body);
    expect(sent.branchId).toBe('sm-marikina');
    expect(sent.format).toBe('Standard 2D');
    expect(sent.cinemaScreen).toBe('Cinema 3');
    expect(sent.date).toBe('2026-12-20');
    expect(sent.time).toBe('7:30 PM');
    expect(sent.seats).toBe('J-8 & J-9');
    expect(sent.note).toBe('Cheese popcorn!');

    expect(await screen.findByText(/LOCKED IN NA ANG MOVIE DATE NATIN!/i)).toBeInTheDocument();
    expect(screen.getByAltText('Avengers: Doomsday official theatrical poster')).toHaveAttribute(
      'src',
      '/scenes/doomsday-official-poster.jpg',
    );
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

  it('loads existing saved booking on mount and supports editing across the 4-step wizard and replaying the invitation', async () => {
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
    expect(screen.getByAltText('Avengers: Doomsday official theatrical poster')).toHaveAttribute(
      'src',
      '/scenes/doomsday-official-poster.jpg',
    );

    fireEvent.click(screen.getByRole('button', { name: /Balikan ang Invitation/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Will you have this movie date with me\?/i }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /May naka-lock na tayong schedule/i }));
    expect(screen.getByText(/LOCKED IN NA ANG MOVIE DATE NATIN!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /I-edit \/ Palitan ang Napili/i }));
    expect(screen.getByRole('heading', { level: 2, name: /Saan tayo manonood\?/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next: Date & Time/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next: Pick Seats/i }));
    expect(screen.getByDisplayValue('E-8 & E-7')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next: Review Tickets/i }));
    expect(screen.getByRole('button', { name: /I-update ang Movie Date Natin/i })).toBeInTheDocument();
  });
});
