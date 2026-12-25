import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BoundTogetherPage from '../pages/BoundTogetherPage.jsx';
import { EXPERIENCE_CONFIG } from './config/experienceConfig.js';
import { STORY_CONTENT } from './config/storyContent.js';

const AT_TEASER = new Date('2026-12-25T11:11:00+08:00').getTime();
const JUST_BEFORE_REVEAL = new Date('2026-12-25T23:10:59+08:00').getTime();
const AFTER_REVEAL = new Date('2026-12-25T23:11:05+08:00').getTime();

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/bound-together']}>
      <BoundTogetherPage />
    </MemoryRouter>,
  );
}

describe('BoundTogetherPage — Two-Stage 12-Hour 11:11 & 3D Bracelets Experience', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('enforces official bracelet ownership and distinct GLB paths in config', () => {
    const [first, second] = STORY_CONTENT.chapter04.bracelets;
    expect(first.owner).toBe('CHICOOOO');
    expect(first.reference).toBe('Matthew 19:26');
    expect(first.modelUrl).toBe('/models/matthew-19-26.glb');
    expect(second.owner).toBe('CHICAAAA');
    expect(second.reference).toBe('Philippians 4:13');
    expect(second.modelUrl).toBe('/models/philippians-4-13.glb');
  });

  it('renders Stage One (11:11 AM teaser) with exact copy, 12:00:00 countdown, neutral title, and zero spoilers', () => {
    vi.spyOn(Date, 'now').mockReturnValue(AT_TEASER);
    renderPage();

    expect(document.title).toBe(EXPERIENCE_CONFIG.teaserBrowserTitle);
    expect(screen.getByText('“Some things are worth waiting for.”')).toBeInTheDocument();
    expect(
      screen.getByText(/ASAWAAAA KOOOO, MAY MUNTING INIHANDA POO AKO PARA SA'YO\./i),
    ).toBeInTheDocument();
    expect(screen.getByText('“Meet me here again at 11:11 PM, my love.”')).toBeInTheDocument();
    expect(screen.getByRole('timer', { name: /countdown until 11:11 pm/i })).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getAllByText('00').length).toBe(2);

    const bodyText = document.body.textContent || '';
    expect(bodyText).not.toMatch(
      /Bound Together by Faith|Matthew 19:26|Philippians 4:13|matthew-19-26|philippians-4-13|bracelet|CHICOOOO|CHICAAAA|Tig isa raw tayo|Tita Beth/i,
    );
    expect(bodyText).not.toMatch(/\b(christmas|santa|pasko|merry|xmas)\b/i);
  });

  it('automatically transitions from Stage One to Stage Two when the live countdown hits zero and never restarts', () => {
    vi.useFakeTimers();
    vi.setSystemTime(JUST_BEFORE_REVEAL);
    const { unmount } = renderPage();

    expect(screen.getByText('“Some things are worth waiting for.”')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(screen.getAllByText('Bound Together by Faith').length).toBeGreaterThanOrEqual(1);
    expect(document.title).toBe(EXPERIENCE_CONFIG.browserTitle);
    expect(window.localStorage.getItem(EXPERIENCE_CONFIG.unlockStorageKey)).toContain('"unlocked":true');

    unmount();
    vi.setSystemTime(AT_TEASER);
    renderPage();
    expect(screen.getAllByText('Bound Together by Faith').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: 'Open our little story' })).toBeInTheDocument();
  });

  it('unfolds Stage Two with official ownership, personal messages, Cinematic Union, lightbox, and photographic fallback', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(AFTER_REVEAL);
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Open our little story' }));

    await waitFor(() => {
      expect(screen.getByText('The Midnight Memory')).toBeInTheDocument();
    });

    // Official ownership and personal messages
    expect(screen.getAllByText('CHICOOOO').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('CHICAAAA').length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText(/ITO POO YUNG BRACELET NA MAPUPUNTA SA CHICOOOO MO, ASAWAAAA KOOOO\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/AT ITO NAMAN POO YUNG BRACELET NG MAGANDA KONG ASAWAAAAAAA\./i),
    ).toBeInTheDocument();

    // Cinematic Union copy
    expect(screen.getByText('Two bracelets. Two Scriptures. One faithful God.')).toBeInTheDocument();
    expect(
      screen.getByText(/YOUR BRACELET REMINDS YOU OF THE STRENGTH WE RECEIVE THROUGH CHRIST\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Two different verses, carried on two different wrists, reminding two hearts to place their faith in the same God\./i),
    ).toBeInTheDocument();

    // Story beats & Scripture references
    expect(screen.getByText('“Tig isa raw tayo.”')).toBeInTheDocument();
    expect(screen.getByText('“Couple e.”')).toBeInTheDocument();
    expect(screen.getByText('“Kulit.”')).toBeInTheDocument();
    expect(screen.getAllByText(/Matthew 19:26/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(/Philippians 4:13/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/Your name close to my heart\. His Word close at hand\./i)).toBeInTheDocument();
    expect(screen.getByText(/THANK YOU SO MUCH POO, TITA BETTTHHHH!/i)).toBeInTheDocument();
    expect(screen.getByText(/NGAYON, MADALAS SA CALL MUNA TAYONG MAGKASAMANG NATUTULOG\./i)).toBeInTheDocument();
    expect(screen.getByText('11:11 PM — BOUND TOGETHER BY FAITH')).toBeInTheDocument();
    expect(screen.getByText('I LOVE YOU, CHICAAAA.')).toBeInTheDocument();

    // Open and close original candid photo lightbox with Escape
    fireEvent.click(screen.getByRole('button', { name: /Enlarge Original photo · 01/i }));
    expect(screen.getByRole('dialog', { name: /Original bracelet photograph/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Original bracelet photograph/i })).not.toBeInTheDocument();
    });

    // Final screen navigation controls
    Element.prototype.scrollIntoView.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Read the love letter again' }));
    fireEvent.click(screen.getByRole('button', { name: 'Revisit the bracelet reveal' }));
    fireEvent.click(screen.getByRole('button', { name: 'Return to the beginning' }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(2);
    expect(window.scrollTo).toHaveBeenCalled();

    // Zero Christmas terminology anywhere
    const bodyText = document.body.textContent || '';
    expect(bodyText).not.toMatch(/\b(christmas|santa|pasko|merry|xmas)\b/i);
  });
});
