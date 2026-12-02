import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import TicketsPage from './TicketsPage.jsx';
import { LETTER_PARAGRAPHS, STORY_CHAPTERS } from './ticketsData.js';

const mount = () => render(<MemoryRouter><TicketsPage /></MemoryRouter>);

describe('11:11 ticket keepsake', () => {
  it('uses both actual ticket details and returns to the ORAS-ORAS book', () => {
    mount();
    for (const seat of ['E-7', 'E-8']) {
      const ticket = screen.getByRole('button', { name: new RegExp(`^Ticket ${seat}`) });
      expect(within(ticket).getByText('Spider-Man: BND')).toBeVisible();
      expect(within(ticket).getByText('06 Aug 2026')).toBeVisible();
      expect(within(ticket).getByText('12:30 PM')).toBeVisible();
      expect(within(ticket).getByText('S Maison Director’s Club 1')).toBeVisible();
    }
    expect(screen.getByRole('link', { name: /Balik sa Alaala/i })).toHaveAttribute('href', '/?book=alaala&p=2');
    expect(screen.queryByText(/00030198|00030199|PHP610/)).not.toBeInTheDocument();
  });

  it('opens the whole letter by keyboard without a seat or clock gate, then restores focus', async () => {
    const user = userEvent.setup();
    const previousTitle = document.title;
    const { unmount } = mount();
    const opener = screen.getByRole('button', { name: 'Buksan ang 11:11 PM na sulat' });
    expect(screen.queryByText(LETTER_PARAGRAPHS[0])).not.toBeInTheDocument();
    opener.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: LETTER_PARAGRAPHS[0] })).toHaveFocus();
    for (const paragraph of LETTER_PARAGRAPHS) expect(screen.getByText(paragraph)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Itupi ang sulat' }));
    expect(opener).toHaveFocus();
    expect(screen.queryByText(LETTER_PARAGRAPHS[0])).not.toBeInTheDocument();
    expect(document.title).toBe('11:11 PM · TWO TICKETS, ONE LOVE STORY');
    unmount();
    expect(document.title).toBe(previousTitle);
  });

  it('pairs the seats, switches tickets, and opens the letter through its shortcut', async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'Tabi tayo sa E-8 at E-7' }));
    for (const seat of ['E-7', 'E-8']) expect(screen.getByRole('button', { name: new RegExp(`^Ticket ${seat}`) })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: /^Ticket E-7/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Upuan ni Chico');
    const shortcut = screen.getByRole('button', { name: 'Dumiretso sa 11:11 PM na sulat' });
    await user.click(shortcut);
    expect(screen.getByRole('heading', { name: LETTER_PARAGRAPHS[0] })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Itupi ang sulat' }));
    expect(shortcut).toHaveFocus();
  });

  it('places E-8 at the far left end with E-7 beside it and preserves each owner', () => {
    mount();
    const row = screen.getByRole('group', { name: /^Row E recliners/ });
    const seats = within(row).getAllByRole('button');
    expect(seats.map(seat => seat.getAttribute('aria-label').match(/E-\d/)[0])).toEqual(['E-8', 'E-7']);
    const leftBlock = within(row).getByRole('group', { name: /^Left block/i });
    expect(leftBlock.firstElementChild).toBe(seats[0]);
    expect(seats[0]).toHaveAccessibleName(/E-8.*Chica/i);
    expect(seats[1]).toHaveAccessibleName(/E-7.*Chico/i);
    expect(screen.getByRole('button', { name: /^Ticket E-8/ })).toHaveAccessibleName(/Chica/i);
    expect(screen.getByRole('button', { name: /^Ticket E-7/ })).toHaveAccessibleName(/Chico/i);
    expect(screen.getByRole('status')).toHaveTextContent('Upuan ni Chica');
  });

  it('matches the reference with five rows and 2 / aisle / 4 / aisle / 2 seats per row', () => {
    mount();
    const rows = screen.getAllByRole('group', { name: /^Row [A-E] (?:seats|recliners)/ });
    expect(rows).toHaveLength(5);
    expect(rows.map(row => row.getAttribute('aria-label').match(/^Row ([A-E])/)[1])).toEqual(['A', 'B', 'C', 'D', 'E']);
    for (const row of rows) {
      const blocks = ['Left block', 'Center block', 'Right block'].map(name => within(row).getByRole('group', { name: new RegExp(`^${name}`, 'i') }));
      expect(blocks.map(block => block.childElementCount)).toEqual([2, 4, 2]);
    }
    expect(screen.queryByRole('group', { name: /^Row F/ })).not.toBeInTheDocument();
  });

  it('makes every story chapter available individually and together', async () => {
    const user = userEvent.setup();
    mount();
    expect(screen.getByRole('button', { name: 'Nakaraang kabanata' })).toBeDisabled();
    for (let i = 0; i < STORY_CHAPTERS.length; i++) {
      expect(screen.getByText(STORY_CHAPTERS[i].body)).toBeVisible();
      if (i < STORY_CHAPTERS.length - 1) await user.click(screen.getByRole('button', { name: 'Susunod na kabanata' }));
    }
    expect(screen.getByRole('button', { name: 'Susunod na kabanata' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Basahin lahat ng kabanata' }));
    for (const chapter of STORY_CHAPTERS) expect(screen.getByText(chapter.body)).toBeVisible();
  });
});
