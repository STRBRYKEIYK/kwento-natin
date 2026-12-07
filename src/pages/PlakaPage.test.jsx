import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PLAKA_DEDICATION, PLAKA_LYRICS } from './plakaData.js';
import PlakaPage from './PlakaPage.jsx';

vi.mock('./plakaData.js', async importOriginal => {
  const data = await importOriginal();
  return { ...data, PLAKA_TRACK: { ...data.PLAKA_TRACK, audioSrc: null, lyricsStatus: 'Original lyric draft; final recording pending' } };
});

vi.mock('./PlakaScene.jsx', async () => {
  const { useEffect } = await import('react');
  return { default: function SceneFallback({ onFallback }) {
    useEffect(() => { onFallback(); }, [onFallback]);
    return <div>Cover-art fallback</div>;
  } };
});

describe('Chico Records with the final recording still pending', () => {
  it('unboxes by keyboard, mounts, and preserves the exact written insert without fabricating playback', async () => {
    const user = userEvent.setup();
    const { container } = render(<MemoryRouter><PlakaPage /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('href', '/?book=liham&p=5');
    expect(container.querySelectorAll('audio')).toHaveLength(1);
    expect(container.querySelector('audio')).not.toHaveAttribute('src');
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
    screen.getByRole('button', { name: 'Buksan ang Sleeve' }).focus();
    await user.keyboard('{Enter}');
    for (const paragraph of PLAKA_DEDICATION) expect(screen.getByText(paragraph)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Ilagay sa Turntable' }));
    await user.click(screen.getByRole('button', { name: 'Ibaba ang Karayom' }));
    expect(container.querySelector('.plaka-page')).toHaveAttribute('data-phase', 'ready');
    expect(screen.getByRole('button', { name: 'Nakaabang ang Audio' })).toBeDisabled();
    expect(screen.getByRole('slider', { name: 'Seek audio position' })).toBeDisabled();
    expect(screen.getByText('Final recording pending.')).toBeVisible();
    await user.click(screen.getByRole('tab', { name: 'Lyric Sheet' }));
    expect(screen.getByText('Original lyric draft; final recording pending')).toBeVisible();
    for (const section of PLAKA_LYRICS) {
      for (const line of section.lines) expect(screen.getAllByText(line).length).toBeGreaterThan(0);
    }
  });

  it('supports arrow and Home/End navigation between sleeve inserts', () => {
    render(<MemoryRouter><PlakaPage /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Buksan ang Sleeve' }));
    const dedication = screen.getByRole('tab', { name: /Written Insert/ });
    dedication.focus();
    fireEvent.keyDown(dedication, { key: 'ArrowRight' });
    const lyrics = screen.getByRole('tab', { name: 'Lyric Sheet' });
    expect(lyrics).toHaveFocus();
    expect(lyrics).toHaveAttribute('aria-selected', 'true');
    expect(dedication).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(lyrics, { key: 'Home' });
    expect(dedication).toHaveFocus();
    fireEvent.keyDown(dedication, { key: 'End' });
    expect(lyrics).toHaveFocus();
  });
});
