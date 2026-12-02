import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PhotoboothPage from './PhotoboothPage.jsx';
import { PHOTOBOOTH_BATCHES, PHOTOBOOTH_LETTER, PHOTOBOOTH_MEMORY } from './photoboothData.js';
import { PHOTOBOOTH_STORY } from './photoboothStory.js';

const mount = () => render(<MemoryRouter><PhotoboothPage /></MemoryRouter>);
afterEach(() => vi.useRealTimers());

describe('October 29 photobooth keepsake', () => {
  it('uses the compact section navigation and focuses the story or letter heading', async () => {
    const user = userEvent.setup();
    mount();
    const nav = screen.getByRole('navigation', { name: 'PAGE SECTIONS' });
    expect(within(nav).getAllByRole('button').map(button => button.textContent)).toEqual(['STORY', 'PHOTOS', 'VIDEOS', 'LETTER']);
    expect(within(nav).getByRole('button', { name: 'PHOTOS (18)' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'VIDEOS (2)' })).toBeInTheDocument();
    await user.click(within(nav).getByRole('button', { name: 'STORY' }));
    expect(screen.getByRole('heading', { name: 'THE STORY BEHIND EVERY FRAME' })).toHaveFocus();
    await user.click(within(nav).getByRole('button', { name: 'LETTER' }));
    expect(screen.getByRole('heading', { name: PHOTOBOOTH_LETTER[0] })).toHaveFocus();
  });

  it('brings gallery print actions back to the booth and selects the matching original strip', async () => {
    const user = userEvent.setup();
    mount();
    const scrollIntoView = vi.fn();
    const booth = screen.getByRole('region', { name: 'CHICO & CHICA BOOTH · OCTOBER 29, 2026' });
    booth.scrollIntoView = scrollIntoView;
    const gallery = screen.getByRole('region', { name: 'EVERY SINGLE FRAME FROM OCTOBER 29, 2026' });
    await user.click(within(gallery).getAllByRole('button', { name: 'PRINT IN BOOTH' })[1]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
    expect(screen.getByRole('status')).toHaveTextContent(PHOTOBOOTH_BATCHES[1].label);
    expect(screen.getByRole('button', { name: /INSPECT FULL COMPLETE STRIP/ }).querySelector('img')).toHaveAttribute('src', PHOTOBOOTH_BATCHES[1].strip.src);
  });

  it('brings the hero print action to the booth so the printed photo is visible', async () => {
    const user = userEvent.setup();
    mount();
    const booth = screen.getByRole('region', { name: 'CHICO & CHICA BOOTH · OCTOBER 29, 2026' });
    const scrollIntoView = vi.fn();
    booth.scrollIntoView = scrollIntoView;
    await user.click(screen.getByRole('button', { name: 'PRINT ORIGINAL STRIP' }));
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
    expect(screen.getByRole('status')).toHaveTextContent('FRESHLY PRINTED');
  });

  it('tells the full date story, including the user-confirmed walk around the malls and private codenames', () => {
    mount();
    for (const chapter of PHOTOBOOTH_STORY) {
      expect(screen.getByRole('heading', { name: chapter.title })).toBeVisible();
      expect(screen.getByText(chapter.body)).toBeVisible();
    }
    expect(PHOTOBOOTH_STORY.find(chapter => chapter.id === 'lakad').body).toContain('LRT MARIKINA STATION');
    const walk = PHOTOBOOTH_STORY.find(chapter => chapter.id === 'lakad').body;
    expect(walk).toContain('ROBINSONS MALL, TAPOS SA STA. LUCIA MALL');
    const afterBooth = PHOTOBOOTH_STORY.find(chapter => chapter.id === 'not-sogood');
    expect(afterBooth.body).toContain('NOT (SOGO)OD');
    expect(afterBooth.body).toContain('AIRCON');
    const allStoryText = PHOTOBOOTH_STORY.map(chapter => `${chapter.title} ${chapter.body}`).join(' ');
    expect(allStoryText).not.toMatch(/HOTEL\s+AVA/i);
    expect(allStoryText.replaceAll('NOT (SOGO)OD', '')).not.toMatch(/SOGO/i);
  });
  it('preserves all 20 original media, the complete letter, and the verified memory', () => {
    const { container } = mount();
    for (const paragraph of PHOTOBOOTH_LETTER) expect(screen.getByText(paragraph)).toBeVisible();
    expect(screen.getByText(`“${PHOTOBOOTH_MEMORY.quote}”`)).toBeVisible();
    expect(screen.getByRole('link', { name: /BALIK SA ALAALA/ })).toHaveAttribute('href', '/?book=alaala&p=3');
    const renderedSources = [...container.querySelectorAll('img,video')].map(element => element.getAttribute('src'));
    for (const batch of PHOTOBOOTH_BATCHES) {
      expect(batch.photos).toHaveLength(8);
      for (const media of [...batch.photos, batch.strip, batch.video]) expect(renderedSources).toContain(media.src);
    }
    const videos = [...container.querySelectorAll('video')];
    expect(videos).toHaveLength(2);
    for (const video of videos) {
      expect(video).toHaveAttribute('controls');
      expect(video).toHaveAttribute('playsinline');
      expect(video).toHaveAttribute('preload', 'metadata');
      expect(video).not.toHaveAttribute('autoplay');
      expect(video.getAttribute('poster')).toMatch(/^https:\/\/firebasestorage/);
    }
    expect(screen.getByRole('heading', { name: /RESERVED FOR ALL THE BEAUTIFUL YEARS GOD HAS YET TO GIVE US/ })).toBeVisible();
    const text = container.textContent;
    expect(text).toBe(text.toUpperCase());
  });

  it('prints immediately for reduced motion, switches batches, and reprints the chosen original', async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'PRINT ORIGINAL STRIP' }));
    expect(screen.getByRole('status')).toHaveTextContent('FRESHLY PRINTED');
    await user.click(within(screen.getByRole('group', { name: 'PHOTOBOOTH SESSION BATCHES' })).getByRole('button', { name: /PAGKATAPOS KUMAIN SA GREENWICH/ }));
    expect(screen.getByRole('status')).toHaveTextContent(PHOTOBOOTH_BATCHES[1].label);
    expect(screen.getByRole('button', { name: /INSPECT FULL COMPLETE STRIP/ }).querySelector('img')).toHaveAttribute('src', PHOTOBOOTH_BATCHES[1].strip.src);
    await user.click(screen.getByRole('button', { name: /REPRINT THIS STRIP/ }));
    expect(screen.getByRole('status')).toHaveTextContent('FRESHLY PRINTED');
    expect(screen.getByRole('status')).toHaveTextContent(PHOTOBOOTH_BATCHES[1].label);
  });

  it('opens full photos by keyboard, browses between batches, and restores focus on Escape', async () => {
    const user = userEvent.setup();
    mount();
    const opener = screen.getByRole('button', { name: 'VIEW FULL STRIP' });
    opener.focus();
    await user.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'CLOSE FULL PHOTO VIEW' })).toHaveFocus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(within(dialog).getByRole('button', { name: 'NEXT PHOTO' })).toHaveFocus();
    await user.keyboard('{Tab}');
    expect(within(dialog).getByRole('button', { name: 'CLOSE FULL PHOTO VIEW' })).toHaveFocus();
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', PHOTOBOOTH_BATCHES[0].strip.src);
    await user.keyboard('{ArrowRight}');
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', PHOTOBOOTH_BATCHES[1].photos[0].src);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(opener).toHaveFocus());
  });
});
