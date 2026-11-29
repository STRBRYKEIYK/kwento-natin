import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LettersPage from './LettersPage.jsx';
import { BOARD_PHOTO, LETTERS, LETTER_PARAGRAPHS, PIN_STORAGE_KEY } from './lettersData.js';
import { mediaUrl } from '../media.js';

const renderPage = () => render(<MemoryRouter><LettersPage /></MemoryRouter>);
const stage = letter => screen.getByRole('article', { name: letter.title });
const stageImage = letter => within(stage(letter)).getByRole('img');
const choose = async (user, index) => user.click(within(screen.getByRole('group', { name: 'Pumili ng liham' })).getAllByRole('button')[index]);

beforeEach(() => { localStorage.clear(); });

describe('11:11 keepsake letters', () => {
  it('preserves the complete supplied message, title and SULAT navigation', () => {
    const oldTitle = document.title;
    const { unmount } = renderPage();
    expect(document.title).toBe('11:11 PM · THE LETTERS I NEVER PUT AWAY');
    for (const paragraph of LETTER_PARAGRAPHS) expect(screen.getByText(paragraph, { exact: true })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /BALIK SA SULAT/ }).every(link => link.getAttribute('href') === '/?book=sulat')).toBe(true);
    unmount();
    expect(document.title).toBe(oldTitle);
  });

  it('opens every authentic stage, closes and flips only the letter with a back', async () => {
    const user = userEvent.setup();
    renderPage();
    const flower = LETTERS[0];
    expect(stageImage(flower)).toHaveAttribute('src', mediaUrl(flower.closed));
    await user.click(screen.getByRole('button', { name: 'Tingnan ang likod' }));
    expect(stageImage(flower)).toHaveAttribute('src', mediaUrl(flower.back));
    await user.click(screen.getByRole('button', { name: 'Balik sa harap' }));
    expect(stageImage(flower)).toHaveAttribute('src', mediaUrl(flower.closed));
    await user.click(screen.getByRole('button', { name: 'Buksan ang liham →' }));
    for (let i = 0; i < flower.stages.length; i++) {
      expect(stageImage(flower)).toHaveAttribute('src', mediaUrl(flower.stages[i]));
      if (i < flower.stages.length - 1) await user.click(screen.getByRole('button', { name: /^Susunod:/ }));
    }
    await choose(user, 1);
    const scrapbook = LETTERS[1];
    expect(screen.queryByRole('button', { name: /Tingnan ang likod|Balik sa harap/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Buksan ang liham →' }));
    expect(stageImage(scrapbook)).toHaveAttribute('src', mediaUrl(scrapbook.stages[0]));
    await user.click(screen.getByRole('button', { name: /^Susunod:/ }));
    expect(stageImage(scrapbook)).toHaveAttribute('src', mediaUrl(scrapbook.stages[1]));
    await user.click(screen.getByRole('button', { name: 'Isara ang liham' }));
    expect(stageImage(scrapbook)).toHaveAttribute('src', mediaUrl(scrapbook.closed));
    await choose(user, 0);
    expect(stageImage(flower)).toHaveAttribute('src', mediaUrl(flower.stages.at(-1)));
    await user.click(screen.getByRole('button', { name: 'Isara ang liham' }));
    expect(stageImage(flower)).toHaveAttribute('src', mediaUrl(flower.closed));
  });

  it('pins both letters independently, persists them, and reopens from the board', async () => {
    const user = userEvent.setup();
    const first = renderPage();
    await user.click(within(stage(LETTERS[0])).getByRole('button', { name: 'Idikit sa corkboard' }));
    expect(JSON.parse(localStorage.getItem(PIN_STORAGE_KEY))).toEqual(['flower']);
    await choose(user, 1);
    expect(within(stage(LETTERS[1])).getByRole('button', { name: 'Idikit sa corkboard' })).toHaveAttribute('aria-pressed', 'false');
    await user.click(within(stage(LETTERS[1])).getByRole('button', { name: 'Idikit sa corkboard' }));
    expect(JSON.parse(localStorage.getItem(PIN_STORAGE_KEY))).toEqual(['flower', 'scrapbook']);
    first.unmount();
    renderPage();
    const remove = screen.getAllByRole('button', { name: 'Alisin sa board' });
    expect(remove).toHaveLength(2);
    await user.click(remove[0]);
    expect(JSON.parse(localStorage.getItem(PIN_STORAGE_KEY))).toEqual(['scrapbook']);
    await user.click(screen.getByRole('button', { name: 'Buksan ulit sa mesa' }));
    expect(stageImage(LETTERS[1])).toHaveAttribute('src', mediaUrl(LETTERS[1].stages[0]));
    expect(screen.getByRole('heading', { name: /Pumili ng liham at/ })).toHaveFocus();
  });

  it.each(['{invalid', '{}', 'null'])('recovers safely from malformed pins: %s', value => {
    localStorage.setItem(PIN_STORAGE_KEY, value);
    renderPage();
    expect(screen.getByText(/Hindi mabasa ang lumang tala/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Alisin sa board' })).not.toBeInTheDocument();
  });

  it('ignores unknown pin IDs and allows session pins when storage is blocked', async () => {
    const user = userEvent.setup();
    localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(['flower', 'unknown', 'flower']));
    const first = renderPage();
    expect(screen.getAllByRole('button', { name: 'Alisin sa board' })).toHaveLength(1);
    first.unmount();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('blocked', 'SecurityError'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('blocked', 'SecurityError'); });
    renderPage();
    expect(screen.getByText(/Hindi ma-access ang browser storage/)).toBeInTheDocument();
    await user.click(within(stage(LETTERS[0])).getByRole('button', { name: 'Idikit sa corkboard' }));
    expect(screen.getByText(/pero hindi ma-save sa browser storage/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alisin sa board' })).toBeInTheDocument();
  });

  it('enlarges the current stage, traps focus, zooms, and restores page access', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'clip';
    const { container, unmount } = renderPage();
    await user.click(screen.getByRole('button', { name: 'Buksan ang liham →' }));
    await user.click(screen.getByRole('button', { name: /^Susunod:/ }));
    const opener = screen.getByRole('button', { name: 'Palakihin ang larawan' });
    await user.click(opener);
    const dialog = screen.getByRole('dialog', { name: /Ang liham na may bulaklak/ });
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', mediaUrl(LETTERS[0].stages[1]));
    const close = within(dialog).getByRole('button', { name: 'Isara (Esc)' });
    expect(close).toHaveFocus();
    expect(container.querySelector('.lt-shell')).toHaveAttribute('inert');
    expect(document.body.style.overflow).toBe('hidden');
    await user.click(within(dialog).getByRole('button', { name: 'Ilapit ang larawan' }));
    expect(within(dialog).getByText('150%')).toBeInTheDocument();
    const enabled = within(dialog).getAllByRole('button').filter(button => !button.disabled);
    enabled.at(-1).focus();
    await user.tab();
    expect(enabled[0]).toHaveFocus();
    await user.tab({ shift: true });
    expect(enabled.at(-1)).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe('clip');
    expect(container.querySelector('.lt-shell')).not.toHaveAttribute('inert');
    await user.click(screen.getByRole('button', { name: 'Palakihin ang aktwal na litrato ng corkboard ni Chico' }));
    expect(within(screen.getByRole('dialog')).getByRole('img')).toHaveAttribute('src', mediaUrl(BOARD_PHOTO));
    unmount();
    expect(document.body.style.overflow).toBe('clip');
    document.body.style.overflow = '';
  });

  it('restores focus to the photo opener after changing the fold inside the viewer', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('button', { name: /^Palakihin para basahin:/ }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Susunod na larawan →' }));
    expect(within(screen.getByRole('dialog')).getByRole('img')).toHaveAttribute('src', mediaUrl(LETTERS[0].back));
    await user.keyboard('{Escape}');
    expect(stageImage(LETTERS[0])).toHaveAttribute('src', mediaUrl(LETTERS[0].closed));
    expect(screen.getByRole('button', { name: /^Palakihin para basahin:/ })).toHaveFocus();
  });
});
