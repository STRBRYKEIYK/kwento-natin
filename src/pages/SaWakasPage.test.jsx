import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MotionGlobalConfig } from 'framer-motion';
import SaWakasPage from './SaWakasPage.jsx';
import { FUTURE_LETTERS, SA_WAKAS_META } from './saWakasData.js';

MotionGlobalConfig.skipAnimations = true;

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/sa-wakas/']}>
      <SaWakasPage />
    </MemoryRouter>,
  );
}

describe('SaWakasPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('walks through the full correspondence journey from envelope to prayer and restart', async () => {
    const user = userEvent.setup();
    renderPage();

    // Screen 0 — Envelope
    expect(screen.getByRole('heading', { name: /PARA SA AKING CHICAAAA/i })).toBeInTheDocument();
    const soundBtn = screen.getByRole('button', { name: /I-on ang marahang tunog/i });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: /Buksan natin, asawa ko/i }));

    // Screen 1 — Origin
    await waitFor(() => {
      expect(screen.getByText(/WE CLAIM IT, LORD! IN JESUS NAME, AMEN!/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Chica · December 10, 2026 · 12:07 PM/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Basahin ang unang liham/i }));

    // Screen 2 — Prologue
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Yero lang ang nakita ko/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/Isang alaala mula sa college days/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Simulan ang walong liham/i }));

    // Screens 3–10 — Eight Future Letters
    for (let i = 0; i < FUTURE_LETTERS.length; i += 1) {
      const letter = FUTURE_LETTERS[i];
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: letter.title })).toBeInTheDocument();
      });
      expect(screen.getByText(`Liham ${i + 1} / ${FUTURE_LETTERS.length}`)).toBeInTheDocument();

      if (i === 0) {
        const keyBtn = screen.getByRole('button', { name: /Pindutin ang munting susi/i });
        await user.click(keyBtn);
        expect(screen.getByText(/Tahanan, hindi lang tirahan\./i)).toBeInTheDocument();
      }
      if (i === 1) {
        const saucerBtn = screen.getByRole('button', { name: /Pindutin ang platito/i });
        await user.click(saucerBtn);
        expect(screen.getByText(/Isang mainit na tasa/i)).toBeInTheDocument();
      }

      const nextLabel = i < FUTURE_LETTERS.length - 1 ? /Susunod na liham/i : /Ang huling liham/i;
      await user.click(screen.getByRole('button', { name: nextLabel }));
    }

    // Screen 11 — SA NGAYON
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Bago ang lahat ng SA WAKAS, may SA NGAYON\./i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Basahin ang panalangin at dedikasyon/i }));

    // Screen 12 — Prayer & Dedication
    await waitFor(() => {
      expect(screen.getByText(/Proverbs 16:9/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Para kay Jersey Anne,/i)).toBeInTheDocument();
    expect(screen.getByText(/With love, Keith Wilhelm\./i)).toBeInTheDocument();

    // Restart returns to envelope
    await user.click(screen.getByRole('button', { name: /Basahin ulit/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Buksan natin, asawa ko/i })).toBeInTheDocument();
    });
  });

  it('opens the contents drawer, jumps to a letter, and closes with Escape', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage: 'origin', letterIndex: 0 }),
    );
    renderPage();

    const drawerBtn = screen.getByRole('button', { name: /Buksan ang talaan ng mga liham/i });
    await user.click(drawerBtn);

    const dialog = await screen.findByRole('dialog', { name: /Talaan ng mga Liham/i });
    expect(dialog).toBeInTheDocument();

    // Press Escape to close
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Reopen and jump to Letter 06 (Paresaan)
    await user.click(drawerBtn);
    await user.click(await screen.findByRole('button', { name: /Magkapares sa Paresaan/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /SA WAKAS, MAGKAPARES SA PARESAAN/i })).toBeInTheDocument();
    });
    expect(screen.getByText('Liham 6 / 8')).toBeInTheDocument();
  });

  it('recovers gracefully from corrupt or out-of-range stored progress', () => {
    window.localStorage.setItem(SA_WAKAS_META.storageKey, '{bad-json');
    const { unmount } = renderPage();
    expect(screen.getByRole('heading', { name: /PARA SA AKING CHICAAAA/i })).toBeInTheDocument();
    unmount();

    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage: 'letter', letterIndex: 999 }),
    );
    renderPage();
    expect(screen.getByRole('heading', { name: /SA WAKAS, NASA BAHAY NA TAYO/i })).toBeInTheDocument();
  });
});
