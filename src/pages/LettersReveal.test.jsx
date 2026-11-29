import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import LettersPage from './LettersPage.jsx';
import { BOARD_PHOTO, LETTER_PARAGRAPHS, PIN_STORAGE_KEY } from './lettersData.js';
import { mediaUrl } from '../media.js';

beforeEach(() => localStorage.clear());

describe('the corkboard reveal requested by Chico', () => {
  it.each([[], ['flower'], ['scrapbook'], ['flower', 'unknown']])('does not expose the corkboard before both real letters are pinned: %j', ids => {
    localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(ids));
    const { container } = render(<MemoryRouter><LettersPage /></MemoryRouter>);
    expect([...container.querySelectorAll('img')].some(image => {
      const src = image.getAttribute('src') || '';
      return src.includes('letters_pinned') || src === mediaUrl(BOARD_PHOTO);
    })).toBe(false);
    expect(container.querySelector('#lt-corkboard')).toBeNull();
    expect(screen.queryByRole('button', { name: /Palakihin ang aktwal na litrato ng corkboard/ })).not.toBeInTheDocument();
  });

  it('reveals the actual board at the head of the bed after restoring both pins', () => {
    localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(['flower', 'scrapbook']));
    const { container } = render(<MemoryRouter><LettersPage /></MemoryRouter>);
    const board = [...container.querySelectorAll('img')].find(image => {
      const src = image.getAttribute('src') || '';
      return src.includes('letters_pinned') || src === mediaUrl(BOARD_PHOTO);
    });
    expect(board).toBeDefined();
    expect(board.alt).toMatch(/ulunan|higaan/i);
    let authoredCopy = container.textContent;
    for (const paragraph of LETTER_PARAGRAPHS) authoredCopy = authoredCopy.replaceAll(paragraph, '');
    expect(authoredCopy).not.toMatch(/harap ng computer|harap ng desk/i);
  });
});
