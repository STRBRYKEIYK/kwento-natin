import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LettersPage from './LettersPage.jsx';
import { BOARD_PHOTO, LETTERS, LETTER_PARAGRAPHS, PIN_STORAGE_KEY } from './lettersData.js';
import { mediaUrl } from '../media.js';

const renderPage = () => render(<MemoryRouter><LettersPage /></MemoryRouter>);

const findSwitcher = () => screen.getByRole('navigation', { name: 'Pumili ng liham' });
const choose = async (user, index) => user.click(within(findSwitcher()).getAllByRole('button')[index]);

const findUtilityBtn = (name) => screen.getByRole('button', { name });

function findArtifactImg() {
  const resolved = LETTERS.flatMap(l => [l.closed, l.back, ...l.stages].filter(Boolean)).map(mediaUrl);
  return screen.getAllByRole('img').find(img => resolved.includes(img.getAttribute('src')));
}

beforeEach(() => { localStorage.clear(); });

describe('11:11 keepsake letters', () => {
  it('preserves the complete supplied message, title and SULAT navigation', () => {
    const oldTitle = document.title;
    const { unmount } = renderPage();
    expect(document.title).toBe('11:11 PM · THE LETTERS I NEVER PUT AWAY');
    for (const paragraph of LETTER_PARAGRAPHS) expect(screen.getByText(paragraph, { exact: true })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /BALIK SA LIHAM/ }).every(link => link.getAttribute('href') === '/?book=liham&p=4')).toBe(true);
    unmount();
    expect(document.title).toBe(oldTitle);
  });

  it('opens every authentic stage via on-object hotspots, closes and flips only the letter with a back', async () => {
    const user = userEvent.setup();
    renderPage();
    const flower = LETTERS[0];

    // Flower starts closed
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.closed));

    // Flip to back via utility bar
    await user.click(findUtilityBtn('Likod'));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.back));

    // Flip back to front
    await user.click(findUtilityBtn('Harap'));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.closed));

    // Open via on-object hotspot
    await user.click(screen.getByRole('button', { name: 'Buksan ang takip ng sobre' }));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.stages[0]));

    // Advance through stages via on-object hotspots
    await user.click(screen.getByRole('button', { name: 'Hilain palabas ang munting avocado' }));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.stages[1]));

    await user.click(screen.getByRole('button', { name: 'Buklatin ang buong liham' }));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.stages[2]));

    // Switch to scrapbook
    await choose(user, 1);
    const scrapbook = LETTERS[1];

    // No back button for scrapbook
    expect(screen.queryByRole('button', { name: 'Likod' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Harap' })).not.toBeInTheDocument();

    // Open scrapbook via on-object hotspot
    await user.click(screen.getByRole('button', { name: 'Buklatin ang unang pahina ng scrapbook' }));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(scrapbook.stages[0]));

    await user.click(screen.getByRole('button', { name: 'Buksan ang buong scrapbook' }));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(scrapbook.stages[1]));

    // Close via utility
    await user.click(findUtilityBtn('Isara'));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(scrapbook.closed));

    // Switch back to flower — should still be at last stage
    await choose(user, 0);
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.stages[2]));

    // Close flower
    await user.click(findUtilityBtn('Isara'));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.closed));
  });

  it('pins both letters independently, persists them, and board appears', async () => {
    const user = userEvent.setup();
    const first = renderPage();

    // Pin flower via utility bar
    await user.click(findUtilityBtn('Idikit'));
    expect(JSON.parse(localStorage.getItem(PIN_STORAGE_KEY))).toEqual(['flower']);

    // Switch to scrapbook, verify it's unpinned
    await choose(user, 1);
    const pinBtn = findUtilityBtn('Idikit');
    expect(pinBtn).toHaveAttribute('aria-pressed', 'false');

    // Pin scrapbook
    await user.click(pinBtn);
    expect(JSON.parse(localStorage.getItem(PIN_STORAGE_KEY))).toEqual(['flower', 'scrapbook']);

    // Board section should now be visible
    expect(document.getElementById('lt-corkboard')).not.toBeNull();

    // Reload — both should be pinned and board visible
    first.unmount();
    renderPage();
    expect(document.getElementById('lt-corkboard')).not.toBeNull();

    // Unpin one — board disappears
    const unpinButtons = screen.getAllByRole('button', { name: 'Alisin' });
    await user.click(unpinButtons[0]);
    expect(JSON.parse(localStorage.getItem(PIN_STORAGE_KEY))).toEqual(['scrapbook']);
    expect(document.getElementById('lt-corkboard')).toBeNull();
  });

  it.each(['{invalid', '{}', 'null'])('recovers safely from malformed pins: %s', value => {
    localStorage.setItem(PIN_STORAGE_KEY, value);
    renderPage();
    expect(screen.getByText(/Hindi mabasa ang lumang tala/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Alisin' })).not.toBeInTheDocument();
  });

  it('ignores unknown pin IDs and allows session pins when storage is blocked', async () => {
    const user = userEvent.setup();
    localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(['flower', 'unknown', 'flower']));
    const first = renderPage();

    // Only one valid pin — should see quiet status
    expect(screen.getByText(/1 sa/)).toBeInTheDocument();

    first.unmount();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('blocked', 'SecurityError'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('blocked', 'SecurityError'); });
    renderPage();
    expect(screen.getByText(/Hindi ma-access ang browser storage/)).toBeInTheDocument();

    // Can still pin in session
    await user.click(findUtilityBtn('Idikit'));
    expect(screen.getByText(/pero hindi ma-save sa browser storage/)).toBeInTheDocument();
  });

  it('enlarges the current stage, traps focus, zooms, and restores page access', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'clip';
    const { container, unmount } = renderPage();
    const flower = LETTERS[0];

    // Open flower to stage 1 (avocado insert)
    await user.click(screen.getByRole('button', { name: 'Buksan ang takip ng sobre' }));
    await user.click(screen.getByRole('button', { name: 'Hilain palabas ang munting avocado' }));

    // Open lightbox via utility bar
    const opener = findUtilityBtn('Basahin nang malapitan');
    await user.click(opener);

    const dialog = screen.getByRole('dialog');
    // Lightbox shows stage views only — stage-1 is at index 1 in stage-only array
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', mediaUrl(flower.stages[1]));
    const close = within(dialog).getByRole('button', { name: 'Isara (Esc)' });
    expect(close).toHaveFocus();
    expect(container.querySelector('.lt-shell')).toHaveAttribute('inert');
    expect(document.body.style.overflow).toBe('hidden');

    // Zoom
    await user.click(within(dialog).getByRole('button', { name: 'Ilapit ang larawan' }));
    expect(within(dialog).getByText('150%')).toBeInTheDocument();

    // Focus trap
    const enabled = within(dialog).getAllByRole('button').filter(button => !button.disabled);
    enabled.at(-1).focus();
    await user.tab();
    expect(enabled[0]).toHaveFocus();
    await user.tab({ shift: true });
    expect(enabled.at(-1)).toHaveFocus();

    // Escape closes
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('clip');
    expect(container.querySelector('.lt-shell')).not.toHaveAttribute('inert');

    unmount();
    expect(document.body.style.overflow).toBe('clip');
    document.body.style.overflow = '';
  });

  it('lightbox browsing does not mutate the desk letter state', async () => {
    const user = userEvent.setup();
    renderPage();
    const flower = LETTERS[0];

    // Open flower to stage 0
    await user.click(screen.getByRole('button', { name: 'Buksan ang takip ng sobre' }));
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.stages[0]));

    // Open lightbox
    await user.click(findUtilityBtn('Basahin nang malapitan'));
    const dialog = screen.getByRole('dialog');

    // Navigate forward in lightbox
    await user.click(within(dialog).getByRole('button', { name: 'Susunod na larawan →' }));
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', mediaUrl(flower.stages[1]));

    // Close lightbox
    await user.keyboard('{Escape}');

    // Desk should still show stage 0, not stage 1
    expect(findArtifactImg()).toHaveAttribute('src', mediaUrl(flower.stages[0]));
  });
});
