import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import UkayUkayPage from './UkayUkayPage.jsx';
import {
  EASTER_EGG,
  LETTER_COPY,
  NEUTRAL_LETTER_LINE,
  TOP_BY_ID,
} from '../ukay-ukay/wardrobeData.js';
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
  it('renders Step 1 Color Palette (Doomsday Green first) before fitting rooms and supports direct letter', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByRole('link', { name: /Library/i })).toHaveAttribute(
      'href',
      '/?book=regalo&p=13',
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Ang Ukay-Ukay/i);

    const paletteHeading = screen.getByRole('heading', {
      name: /Anong color palette natin, ASAWAAAA\?/i,
    });
    const chicoHeading = screen.getByRole('heading', { name: /Anong bagay kay Chico\?/i });
    const chicaHeading = screen.getByRole('heading', { name: /Ikaw naman, ASAWAAAA!/i });

    expect(
      paletteHeading.compareDocumentPosition(chicoHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      chicoHeading.compareDocumentPosition(chicaHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    const paletteGroup = screen.getByRole('radiogroup', { name: 'Pumili ng color palette natin' });
    expect(within(paletteGroup).getByRole('radio', { name: /Doomsday Green/i })).toBeVisible();

    const directButtons = screen.getAllByRole('button', { name: 'Basahin muna ang sulat' });
    await user.click(directButtons[0]);

    expect(screen.getByRole('heading', { name: LETTER_COPY.title })).toBeVisible();
    expect(screen.getByText(NEUTRAL_LETTER_LINE)).toBeVisible();
  });

  it('supports styling both Chico & Chica, one-piece dress notice, Couple Reveal, and Doomsday margin note', async () => {
    const user = userEvent.setup();
    renderPage();

    // Step 1: Select Doomsday Green -> racks immediately filter to aligned green choices
    const paletteGroup = screen.getByRole('radiogroup', { name: 'Pumili ng color palette natin' });
    await user.click(within(paletteGroup).getByRole('radio', { name: /Doomsday Green/i }));
    expect(screen.getAllByText(/Aligned to/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Bagay sa palette/i).length).toBeGreaterThan(0);

    // Off-palette tops are hidden while aligned to Doomsday Green
    const chicoTops = screen.getByRole('radiogroup', { name: 'Pumili ng top ni Chico' });
    expect(within(chicoTops).queryByRole('radio', { name: /Navy quarter zip/i })).not.toBeInTheDocument();
    expect(within(chicoTops).queryByRole('radio', { name: /Mocha corduroy/i })).not.toBeInTheDocument();

    // Optional toggle reveals the full rack, then filters back cleanly
    const showAllButtons = screen.getAllByRole('button', { name: 'Tingnan lahat ng damit' });
    await user.click(showAllButtons[0]);
    expect(within(chicoTops).getByRole('radio', { name: /Navy quarter zip/i })).toBeVisible();
    await user.click(screen.getAllByRole('button', { name: 'Doomsday Green lang' })[0]);
    expect(within(chicoTops).queryByRole('radio', { name: /Navy quarter zip/i })).not.toBeInTheDocument();

    // Step 2: Style Chico (Forest green long sleeves + Ivory wide pants + keyboard tab nav)
    await user.click(within(chicoTops).getByRole('radio', { name: /Forest green long sleeves/i }));

    const chicoBottomTab = document.getElementById('uk-tab-bottom');
    const topTab = document.getElementById('uk-tab-top');
    topTab.focus();
    fireEvent.keyDown(topTab, { key: 'ArrowRight' });
    expect(chicoBottomTab).toHaveFocus();
    await user.click(screen.getByRole('radio', { name: /Warm ivory wide pants/i }));
    expect(chicoBottomTab).toHaveAttribute('aria-selected', 'true');

    // Step 3: Style Chica with one-piece Sage floral midi dress
    await user.click(screen.getByRole('radio', { name: /Sage floral midi dress/i }));
    await user.click(document.getElementById('uk-chica-tab-bottom'));
    expect(screen.getByText(/One-piece dress ang pinili mo!/i)).toBeVisible();

    // Couple reveal & couple keepsake heading
    expect(screen.getByRole('heading', { name: /Ready na po ang couple OOTD natin!/i })).toBeVisible();
    expect(screen.getByRole('heading', { name: /Our Couple Lookbook/i })).toBeVisible();

    // Pocket letter renders dynamic Chico top + couple Doomsday margin note
    await user.click(screen.getByRole('button', { name: 'Buksan ang munting sulat' }));
    expect(screen.getByText(TOP_BY_ID.forest.letterLine)).toBeVisible();
    expect(
      screen.getByText(/Sage floral midi dress para sa magandang asawa ko · Doomsday Green/i),
    ).toBeVisible();

    // Skipping Chica returns cleanly to Solo Reveal
    await user.click(screen.getByRole('button', { name: 'Chico lang muna' }));
    expect(screen.getByRole('heading', { name: /Ready na po ang model mo!/i })).toBeVisible();
    expect(screen.getByText(/Noted din po: Doomsday Green para sa Wednesday/i)).toBeVisible();
  });

  it('toggles the optional garment tag easter egg, handles export failure honestly, and replays cleanly', async () => {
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

    await user.click(screen.getByRole('button', { name: 'Buksan ang munting sulat' }));
    await user.click(screen.getByRole('button', { name: 'Ulit tayo' }));
    expect(screen.queryByText(EASTER_EGG.headline)).not.toBeInTheDocument();
    const topsGroup = screen.getByRole('radiogroup', { name: 'Pumili ng top ni Chico' });
    for (const radio of within(topsGroup).getAllByRole('radio')) {
      expect(radio).toHaveAttribute('aria-checked', 'false');
    }
  });
});
