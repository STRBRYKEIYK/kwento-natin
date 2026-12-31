import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import NewYear2027Page from '../../pages/NewYear2027Page.jsx';

function renderPage(initialEntry = '/new-year-2027') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <NewYear2027Page />
    </MemoryRouter>,
  );
}

describe('NewYear2027Page', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('renders pre-midnight acts, enforces ownership & verse accuracy, and opens letters', async () => {
    vi.setSystemTime(new Date('2026-12-31T23:30:00+08:00'));
    const user = userEvent.setup();
    renderPage();

    // Act I
    expect(screen.getByText(/MY LAST 11:11,/i)).toBeInTheDocument();
    expect(screen.getByText(/MY FIRST 12:00\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Play ambient sound/i })).toHaveAttribute('aria-pressed', 'false');

    // Act II — Symbolic 11:11 clock
    expect(screen.getByText(/11:11 PM — MY FAVORITE BLESSING OF 2026/i)).toBeInTheDocument();

    // Act III — Capybara ownership (CHICOOOBARA -> CHICAAAA, CHICAAABARAAA -> CHICOOOO)
    await user.click(screen.getByRole('button', { name: /Memory 04: The Capybara Adventures/i }));
    const capyDialog = screen.getByRole('dialog');
    expect(within(capyDialog).getByText('CHICOOOBARA')).toBeInTheDocument();
    expect(within(capyDialog).getByText('Belongs to CHICAAAA')).toBeInTheDocument();
    expect(within(capyDialog).getByText('CHICAAABARAAA')).toBeInTheDocument();
    expect(within(capyDialog).getByText('Belongs to CHICOOOO')).toBeInTheDocument();
    await user.click(within(capyDialog).getAllByRole('button', { name: /Return to constellation/i })[0]);

    // Act III — Bracelet assignments (CHICOOOO -> Matthew 19:26, CHICAAAA -> Philippians 4:13)
    await user.click(screen.getByRole('button', { name: /Memory 07: Our Matching Bracelets/i }));
    const brDialog = screen.getByRole('dialog');
    expect(within(brDialog).getByText('Matthew 19:26')).toBeInTheDocument();
    expect(within(brDialog).getByText('Philippians 4:13')).toBeInTheDocument();
    await user.click(within(brDialog).getAllByRole('button', { name: /Return to constellation/i })[0]);

    // Act III — Dec 31 ginataan & coffee jelly note
    await user.click(screen.getByRole('button', { name: /Memory 10: December 31, 2026/i }));
    const decDialog = screen.getByRole('dialog');
    expect(within(decDialog).getByText(/GINATAAN AT COFFEE JELLY/i)).toBeInTheDocument();
    await user.click(within(decDialog).getAllByRole('button', { name: /Return to constellation/i })[0]);

    // Act IV — Open Letter 5 verbatim
    await user.click(screen.getByRole('button', { name: /Open letter 05: One Last Letter of 2026/i }));
    const letterDialog = screen.getByRole('dialog');
    expect(within(letterDialog).getByText(/MY BEAUTIFUL ASAWAAAA KOOOOOO,/i)).toBeInTheDocument();
    await user.click(within(letterDialog).getByRole('button', { name: /Fold letter back into envelope/i }));

    // Act V — Countdown visible and Act VII sealed pre-midnight
    expect(screen.getByRole('timer')).toBeInTheDocument();
    expect(screen.getByText(/Sealed until 12:00 AM PHT/i)).toBeInTheDocument();
  });

  it('unlocks Acts VII–X post-midnight, opens the 12:00 AM letter, turns book pages, and shows prayer & sunrise', async () => {
    vi.setSystemTime(new Date('2027-01-01T00:05:00+08:00'));
    const user = userEvent.setup();
    renderPage();

    // Act VII — First 12:00 Love Letter unlocked
    await user.click(screen.getByRole('button', { name: /Break seal & read letter/i }));
    const nyDialog = screen.getByRole('dialog');
    expect(within(nyDialog).getByText(/12:00 AM — MY FIRST LOVE LETTER OF 2027/i)).toBeInTheDocument();
    await user.click(within(nyDialog).getByRole('button', { name: /Fold letter back into envelope/i }));

    // Act VIII — 365 Unwritten Pages book opens and reaches Page 365
    await user.click(screen.getByRole('button', { name: /Open book: The Days We Have Yet to Remember/i }));
    expect(screen.getByText(/Page 001 of 365/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '365' }));
    expect(screen.getByRole('heading', { name: /Yet to Be Written/i })).toBeInTheDocument();
    expect(screen.getByText(/memories we have not made yet/i)).toBeInTheDocument();

    // Act IX — Prayer & all 4 NASB 2020 Scripture references
    expect(screen.getByText(/A Prayer for Us/i)).toBeInTheDocument();
    expect(screen.getByText(/1 John 4:19/i)).toBeInTheDocument();
    expect(screen.getByText(/1 Corinthians 13:4–7/i)).toBeInTheDocument();

    // Act X — First Sunrise finale
    expect(screen.getByText(/THE YEAR MAY CHANGE,/i)).toBeInTheDocument();
    expect(screen.getByText(/Happy New Year, my beautiful love\./i)).toBeInTheDocument();

    // Countdown Replay — 1-Minute Clock mode
    await user.click(screen.getByRole('button', { name: /Replay 1-Minute Clock/i }));
    expect(screen.getByText(/Replaying Our Final Minute/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Jump to final 10s/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Jump to final 10s/i }));
    expect(screen.getByRole('dialog', { name: /Replaying final ten seconds countdown/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Exit replay/i }));
    expect(screen.queryByRole('dialog', { name: /Replaying final ten seconds countdown/i })).not.toBeInTheDocument();

    // Countdown Replay — Direct 10s replay
    await user.click(screen.getByRole('button', { name: /Replay 10s Countdown → Midnight/i }));
    expect(screen.getByRole('dialog', { name: /Replaying final ten seconds countdown/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Exit replay/i }));

    // Star morph replay link still available
    expect(screen.getByRole('button', { name: /Replay star morph only/i })).toBeInTheDocument();
  });
});
