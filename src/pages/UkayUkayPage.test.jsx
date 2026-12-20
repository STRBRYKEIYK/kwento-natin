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
  window.history.replaceState(null, '', '/ukay-ukay/');
  window.scrollTo = vi.fn();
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

describe('UkayUkayPage wizard', () => {
  it('renders only Invitation first (no simultaneous fitting rooms) and supports direct letter jump', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByRole('link', { name: /Library/i })).toHaveAttribute(
      'href',
      '/?book=regalo&p=13',
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Ang Ukay-Ukay/i);
    expect(screen.queryByRole('heading', { name: /Anong color palette natin/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Anong bagay kay Chico\?/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Ikaw naman, ASAWAAAA!/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Basahin muna ang sulat' }));
    expect(screen.getByRole('heading', { name: LETTER_COPY.title })).toBeVisible();
    expect(screen.getByText(NEUTRAL_LETTER_LINE)).toBeVisible();
  });

  it('walks through all 6 wizard steps with palette alignment, 100% photoreal Chica WebPs, couple reveal, keepsake, and pocket letter', async () => {
    const user = userEvent.setup();
    renderPage();

    // Invitation -> Step 1: Palette
    await user.click(screen.getByRole('button', { name: 'Pili muna ng color palette' }));
    expect(screen.getByRole('heading', { name: /Anong color palette natin, ASAWAAAA\?/i })).toBeVisible();
    expect(screen.queryByRole('heading', { name: /Anong bagay kay Chico\?/i })).not.toBeInTheDocument();

    const paletteGroup = screen.getByRole('radiogroup', { name: 'Pumili ng color palette natin' });
    await user.click(within(paletteGroup).getByRole('radio', { name: /Doomsday Green/i }));
    expect(screen.getByText(/GREEN NA GREEN PARA SA WEDNESDAY/i)).toBeVisible();

    // Step 1 -> Step 2: Chico
    await user.click(screen.getByRole('button', { name: /Sunod: Si Chico/i }));
    expect(screen.getByRole('heading', { name: /Anong bagay kay Chico\?/i })).toBeVisible();
    expect(screen.queryByRole('heading', { name: /Anong color palette natin/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Aligned to/i)).toBeVisible();

    // Off-palette tops are hidden under Doomsday Green, while new Doomsday Green collection is shown
    const chicoTops = screen.getByRole('radiogroup', { name: 'Pumili ng top ni Chico' });
    expect(within(chicoTops).getByRole('radio', { name: /Doomsday Green Classic Polo/i })).toBeVisible();
    expect(within(chicoTops).getByRole('radio', { name: /Doomsday Green Corduroy/i })).toBeVisible();
    expect(within(chicoTops).queryByRole('radio', { name: /Navy quarter zip/i })).not.toBeInTheDocument();

    // Toggle reveals all, then filters back
    await user.click(screen.getByRole('button', { name: 'Tingnan lahat ng damit' }));
    expect(within(chicoTops).getByRole('radio', { name: /Navy quarter zip/i })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Doomsday Green lang' }));
    expect(within(chicoTops).queryByRole('radio', { name: /Navy quarter zip/i })).not.toBeInTheDocument();

    await user.click(within(chicoTops).getByRole('radio', { name: /Forest green long sleeves/i }));

    // Keyboard tab nav on Chico fitting room
    const topTab = document.getElementById('uk-tab-top');
    const bottomTab = document.getElementById('uk-tab-bottom');
    topTab.focus();
    fireEvent.keyDown(topTab, { key: 'ArrowRight' });
    expect(bottomTab).toHaveFocus();
    await user.click(screen.getByRole('radio', { name: /Warm ivory wide pants/i }));

    // Step 2 -> Step 3: Chica (verify ZERO .svg garment images & one-piece dress notice!)
    await user.click(screen.getByRole('button', { name: /Sunod: Si Chica/i }));
    expect(screen.getByRole('heading', { name: /Ikaw naman, ASAWAAAA!/i })).toBeVisible();
    const chicaImgs = [...document.querySelectorAll('.uk-item-card img, .uk-board-slot img')];
    expect(chicaImgs.length).toBeGreaterThan(0);
    for (const img of chicaImgs) {
      expect(img.getAttribute('src')).toMatch(/\.webp$/);
    }

    await user.click(screen.getByRole('radio', { name: /Sage floral midi dress/i }));
    await user.click(document.getElementById('uk-chica-tab-bottom'));
    expect(screen.getByText(/One-piece dress ang pinili mo!/i)).toBeVisible();
    await user.click(document.getElementById('uk-chica-tab-top'));
    await user.click(screen.getByRole('radio', { name: /Green & white long sleeves/i }));
    await user.click(document.getElementById('uk-chica-tab-finalTouch'));
    await user.click(screen.getByRole('radio', { name: /Cream ballet flats/i }));

    // Step 3 -> Step 4: Couple Reveal
    await user.click(screen.getByRole('button', { name: /Ito na ang look natin/i }));
    expect(screen.getByRole('heading', { name: /Ready na po ang couple OOTD natin!/i })).toBeVisible();

    // Step 4 -> Step 5: Couple Keepsake (test paper themes + caption picker!)
    await user.click(screen.getByRole('button', { name: /Gumawa ng lookbook card/i }));
    expect(screen.getByRole('heading', { name: /Our Couple Lookbook/i })).toBeVisible();
    const card = screen.getByRole('article', { name: /couple keepsake lookbook card/i });
    expect(card).toHaveAttribute('data-theme', 'ivory');
    await user.click(screen.getByRole('radio', { name: 'Noir Film' }));
    expect(card).toHaveAttribute('data-theme', 'noir');
    await user.click(screen.getByRole('radio', { name: 'Doomsday Sage' }));
    expect(card).toHaveAttribute('data-theme', 'sage');

    // Step 5 -> Step 6: Pocket Letter (closed first, then open)
    await user.click(screen.getByRole('button', { name: /Sunod: Pocket surprise/i }));
    expect(screen.getByRole('button', { name: 'Buksan ang munting sulat' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Buksan ang munting sulat' }));
    expect(screen.getByText(TOP_BY_ID.forest.letterLine)).toBeVisible();
    expect(
      screen.getByText(/Green & white long sleeves para sa magandang asawa ko · Doomsday Green/i),
    ).toBeVisible();

    // Replay jumps cleanly back to Step 1: Palette
    await user.click(screen.getByRole('button', { name: 'Ulit tayo' }));
    expect(screen.getByRole('heading', { name: /Anong color palette natin, ASAWAAAA\?/i })).toBeVisible();
  });

  it('supports Chico lang muna solo reveal, easter egg tag, and honest export failure', async () => {
    const user = userEvent.setup();
    vi.spyOn(keepsakeExport, 'renderKeepsakeBlob').mockRejectedValue(
      new Error('Export failed safely.'),
    );

    renderPage();
    await user.click(screen.getByRole('button', { name: 'Pili muna ng color palette' }));
    await user.click(screen.getByRole('button', { name: /Skip palette muna/i }));
    await user.click(screen.getByRole('radio', { name: /Oatmeal knit/i }));

    await user.click(screen.getByRole('button', { name: /Sunod: Si Chica/i }));
    await user.click(screen.getByRole('button', { name: 'Chico lang muna' }));
    expect(screen.getByRole('heading', { name: /Ready na po ang model mo!/i })).toBeVisible();

    await user.click(screen.getByRole('button', { name: /Gumawa ng lookbook card/i }));
    await user.click(screen.getByRole('button', { name: EASTER_EGG.label }));
    expect(screen.getByText(EASTER_EGG.headline)).toBeVisible();
    expect(screen.getByText(EASTER_EGG.note)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Save lookbook' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Export failed safely.');
  });
});
