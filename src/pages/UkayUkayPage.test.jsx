import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import UkayUkayPage from './UkayUkayPage.jsx';
import { EASTER_EGG, LETTER_COPY, NEUTRAL_LETTER_LINE, TOP_BY_ID } from '../ukay-ukay/wardrobeData.js';
import * as keepsakeExport from '../ukay-ukay/keepsakeExport.js';

beforeEach(() => {
  window.sessionStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <UkayUkayPage />
    </MemoryRouter>,
  );
}

describe('UkayUkayPage', () => {
  it('renders the hero invitation, library back-link, and direct neutral pocket letter', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByRole('link', { name: /Library/i })).toHaveAttribute(
      'href',
      '/?book=regalo&p=13',
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Ang Ukay-Ukay/i);

    const directButtons = screen.getAllByRole('button', { name: 'Basahin muna ang sulat' });
    await user.click(directButtons[0]);

    expect(screen.getByRole('heading', { name: LETTER_COPY.title })).toBeVisible();
    expect(screen.getByText(NEUTRAL_LETTER_LINE)).toBeVisible();
  });

  it('supports keyboard category tabs, radio selections, palette skip, and live post-reveal updates', async () => {
    const user = userEvent.setup();
    renderPage();

    const topTab = screen.getByRole('tab', { name: /Top/i });
    topTab.focus();
    fireEvent.keyDown(topTab, { key: 'ArrowRight' });
    const bottomTab = screen.getByRole('tab', { name: /Bottom/i });
    expect(bottomTab).toHaveFocus();
    expect(bottomTab).toHaveAttribute('aria-selected', 'true');

    await user.click(screen.getByRole('radio', { name: /Straight-cut blue jeans/i }));

    fireEvent.keyDown(bottomTab, { key: 'ArrowRight' });
    const finalTab = screen.getByRole('tab', { name: /Final touch/i });
    expect(finalTab).toHaveFocus();
    await user.click(screen.getByRole('radio', { name: /Keep it simple/i }));

    await user.click(topTab);
    await user.click(screen.getByRole('radio', { name: /Navy quarter zip/i }));

    // Choose a palette then open pocket letter
    await user.click(screen.getByRole('radio', { name: /Navy & Oatmeal/i }));
    await user.click(screen.getByRole('button', { name: 'Buksan ang munting sulat' }));

    expect(screen.getByText(TOP_BY_ID.navy.letterLine)).toBeVisible();
    expect(screen.getByText(/Noted din po: Navy & Oatmeal ang matching color natin!/i)).toBeVisible();

    // Editing top after reveal updates the letter immediately without stale text
    await user.click(screen.getByRole('radio', { name: /Mocha corduroy/i }));
    expect(screen.getByText(TOP_BY_ID.mocha.letterLine)).toBeVisible();
    expect(screen.queryByText(TOP_BY_ID.navy.letterLine)).not.toBeInTheDocument();

    // Skipping palette removes the margin addendum
    await user.click(screen.getByRole('button', { name: 'Chico lang muna' }));
    expect(screen.queryByText(/Noted din po:/i)).not.toBeInTheDocument();
  });

  it('toggles the optional garment tag easter egg and handles export failure honestly', async () => {
    const user = userEvent.setup();
    vi.spyOn(keepsakeExport, 'renderKeepsakeBlob').mockRejectedValue(
      new Error('Export failed safely.'),
    );

    renderPage();
    await user.click(screen.getByRole('radio', { name: /Oatmeal knit/i }));

    const tagBtn = screen.getByRole('button', { name: EASTER_EGG.label });
    await user.click(tagBtn);
    expect(screen.getByText(EASTER_EGG.headline)).toBeVisible();
    expect(screen.getByText(EASTER_EGG.note)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Save lookbook' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Export failed safely.');

    // Replay resets selections cleanly
    await user.click(screen.getByRole('button', { name: 'Buksan ang munting sulat' }));
    await user.click(screen.getByRole('button', { name: 'Ulit tayo' }));
    expect(screen.queryByText(EASTER_EGG.headline)).not.toBeInTheDocument();
    const topsGroup = screen.getByRole('radiogroup', { name: 'Pumili ng top' });
    for (const radio of within(topsGroup).getAllByRole('radio')) {
      expect(radio).toHaveAttribute('aria-checked', 'false');
    }
  });
});
