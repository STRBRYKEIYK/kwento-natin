import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import TahananPage from './TahananPage.jsx';
import { TAHANAN_LETTER, TAHANAN_JOURNEY, TAHANAN_GALLERY, TAHANAN_FINALE } from './tahananData.js';
import { currentAudio } from '../letter/test/setup.js';

function showPage(props = {}) {
  return render(<MemoryRouter><TahananPage {...props} /></MemoryRouter>);
}

function placeButton(place) {
  return within(screen.getByRole('group', { name: 'MGA SULOK NG TAHANAN' }))
    .getByRole('button', { name: new RegExp(place.label) });
}

function sceneStub({ entered, activePlace, finale, onSelectPlace, onInteract, resetViewKey }) {
  return <div data-testid="room" data-entered={String(entered)} data-place={activePlace} data-finale={String(finale)} data-reset={resetViewKey}>
    <button onClick={() => onSelectPlace('bintana')}>Visit the window from the scene</button>
    <button onClick={() => onInteract('flowers')}>OPEN THE FLOWERS FROM THE SCENE</button>
  </div>;
}

function expectCompleteLetter() {
  expect([...document.querySelectorAll('.th-letter-paragraph')].map(p => p.textContent))
    .toEqual(TAHANAN_LETTER);
  for (const paragraph of document.querySelectorAll('.th-letter-paragraph')) expect(paragraph).toBeVisible();
}

describe('Tahanan cinematic home', () => {
  it('allows immediate reading, enters the home, and keeps scene and native navigation in sync', () => {
    showPage({ roomStage: sceneStub });
    expectCompleteLetter();
    expect(document.querySelector('#th-letter-heading')).not.toHaveFocus();
    expect(currentAudio().playCalls).toBe(0);
    expect(screen.getByTestId('room')).toHaveAttribute('data-entered', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'PUMASOK SA TAHANAN' }));
    expect(screen.getByTestId('room')).toHaveAttribute('data-entered', 'true');
    for (const place of TAHANAN_JOURNEY) {
      fireEvent.click(placeButton(place));
      fireEvent.click(placeButton(place));
      expect(placeButton(place)).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByTestId('room')).toHaveAttribute('data-place', place.id);
      expect(screen.queryByText(place.body)).not.toBeInTheDocument();
      expectCompleteLetter();
    }
    expect(document.querySelector('.th-hud-progress')).toHaveTextContent('4 / 4 SULOK');
    fireEvent.click(placeButton(TAHANAN_JOURNEY[0]));
    fireEvent.click(screen.getByRole('button', { name: 'Visit the window from the scene' }));
    expect(placeButton(TAHANAN_JOURNEY[3])).toHaveAttribute('aria-pressed', 'true');
    expect(within(screen.getByRole('group', { name: 'MGA SULOK NG TAHANAN' }))
      .getAllByRole('button').filter(button => button.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
    expect(document.querySelector('.th-discovery-panel')).toBeNull();
    expect(document.querySelector('.th-turntable-section')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'IBALIK ANG TINGIN' }));
    expect(screen.getByTestId('room')).toHaveAttribute('data-reset', '1');
    fireEvent.click(screen.getByRole('button', { name: 'OPEN THE FLOWERS FROM THE SCENE' }));
    expect(within(screen.getByRole('dialog')).getByText(TAHANAN_JOURNEY[3].body)).toBeVisible();
    expect(currentAudio().playCalls).toBe(0);
  });

  it('makes the finale available without completing the tour and can replay the arrival', async () => {
    const user = userEvent.setup();
    showPage({ roomStage: sceneStub });
    await user.click(screen.getByRole('button', { name: 'PUMASOK SA TAHANAN' }));
    expect(document.querySelector('.th-hud-progress')).toHaveTextContent('1 / 4 SULOK');
    await user.click(screen.getByRole('button', { name: 'ANG 11:11 NATIN' }));
    expect(screen.getByText(TAHANAN_FINALE.body)).toBeVisible();
    expect(screen.getByTestId('room')).toHaveAttribute('data-finale', 'true');
    expectCompleteLetter();
    await user.click(screen.getAllByRole('button', { name: 'BALIKAN MULA SA PINTUAN' })[0]);
    expect(screen.getByTestId('room')).toHaveAttribute('data-entered', 'false');
    expect(screen.getByTestId('room')).toHaveAttribute('data-finale', 'false');
    expect(screen.getByRole('button', { name: 'PUMASOK SA TAHANAN' })).toBeVisible();
  });

  it('opens the photo wall, traps focus, browses photos, and returns focus when closed', async () => {
    const user = userEvent.setup();
    showPage();
    await user.click(screen.getByRole('button', { name: 'PUMASOK SA TAHANAN' }));
    const opener = screen.getByRole('button', { name: 'BUKSAN ANG LARAWAN 1' });
    await user.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'MGA LITRATO SA PASILYO' });
    const close = within(dialog).getByRole('button', { name: 'ISARA' });
    expect(close).toHaveFocus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(within(dialog).getByRole('button', { name: /SUSUNOD/ })).toHaveFocus();
    await user.keyboard('{Tab}');
    expect(close).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(within(dialog).getByRole('img', { name: TAHANAN_GALLERY[1].alt })).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('plays the selected song only on request and preserves one player through the tour', async () => {
    const user = userEvent.setup();
    const { unmount } = showPage();
    const audio = currentAudio();
    await user.click(screen.getByRole('button', { name: 'PUMASOK SA TAHANAN' }));
    await user.click(placeButton(TAHANAN_JOURNEY[2]));
    expect(audio.playCalls).toBe(0);
    await user.click(screen.getByRole('button', { name: 'BUKSAN ANG PLAKA' }));
    await user.click(screen.getByRole('button', { name: 'I-PLAY' }));
    expect(screen.getByRole('button', { name: 'I-PAUSE' })).toBeVisible();
    await user.click(within(screen.getByRole('group', { name: 'MGA KANTA SA SALA' })).getByRole('button', { name: 'PARU-PARO' }));
    expect(audio.paused).toBe(true);
    expect(audio.playCalls).toBe(1);
    await user.click(screen.getByRole('button', { name: 'ISARA' }));
    await user.click(placeButton(TAHANAN_JOURNEY[3]));
    expect(audio.playCalls).toBe(1);
    unmount();
    expect(audio.paused).toBe(true);
  });

  it('takes the reader directly to the letter and back to its place in the library', () => {
    showPage();
    fireEvent.click(screen.getAllByRole('link', { name: /Basahin ang liham/i })[0]);
    expect(document.querySelector('#th-letter-heading')).toHaveFocus();
    const backLinks = screen.getAllByRole('link', { name: /library/i });
    expect(backLinks.length).toBeGreaterThan(0);
    for (const link of backLinks) expect(link).toHaveAttribute('href', '/?book=lambing&p=9');
  });

  it('restores the previous page appearance and title when leaving the keepsake', () => {
    document.title = 'Library ni Chico para kay Chica';
    const oldBodyStyle = document.body.getAttribute('style');
    const oldHtmlStyle = document.documentElement.getAttribute('style');
    const theme = document.createElement('meta');
    theme.name = 'theme-color';
    theme.content = '#eeeeee';
    document.head.append(theme);
    document.body.style.margin = '6px';
    document.body.style.backgroundColor = '#eeeeee';
    document.documentElement.style.backgroundColor = '#ffffff';
    const { unmount } = showPage();
    try {
      expect(document.title).toMatch(/TAHANAN/i);
      expect(document.body.style.margin).toBe('0px');
      expect(theme.content).toBe('#120e0b');
      unmount();
      expect(document.title).toBe('Library ni Chico para kay Chica');
      expect(document.body.style.margin).toBe('6px');
      expect(document.body.style.backgroundColor).toBe('rgb(238, 238, 238)');
      expect(document.documentElement.style.backgroundColor).toBe('rgb(255, 255, 255)');
      expect(theme.content).toBe('#eeeeee');
    } finally {
      unmount();
      theme.remove();
      if (oldBodyStyle === null) document.body.removeAttribute('style');
      else document.body.setAttribute('style', oldBodyStyle);
      if (oldHtmlStyle === null) document.documentElement.removeAttribute('style');
      else document.documentElement.setAttribute('style', oldHtmlStyle);
    }
  });
});
