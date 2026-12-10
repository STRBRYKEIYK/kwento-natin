import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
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

  it('walks through the full ALL CAPS correspondence journey from envelope to prayer and restart', async () => {
    const user = userEvent.setup();
    renderPage();

    // Screen 0 — Envelope
    expect(screen.getByRole('heading', { name: 'PARA SA AKING CHICAAAA' })).toBeInTheDocument();
    const soundBtn = screen.getByRole('button', { name: 'I-ON ANG MARAHANG TUNOG' });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'BUKSAN NATIN, ASAWA KO' }));

    // Screen 1 — Origin
    await waitFor(() => {
      expect(screen.getByText(/WE CLAIM IT, LORD! IN JESUS NAME, AMEN!/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/CHICA · DECEMBER 10, 2026 · 12:07 PM/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /BASAHIN ANG UNANG LIHAM/ }));

    // Screen 2 — Prologue
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'YERO LANG ANG NAKITA KO' })).toBeInTheDocument();
    });
    expect(screen.getByText('ISANG ALAALA MULA SA COLLEGE DAYS')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /SIMULAN ANG WALONG LIHAM/ }));

    // Screens 3–10 — Eight Future Letters
    for (let i = 0; i < FUTURE_LETTERS.length; i += 1) {
      const letter = FUTURE_LETTERS[i];
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: letter.title })).toBeInTheDocument();
      });
      expect(screen.getByText(`LIHAM ${i + 1} / ${FUTURE_LETTERS.length}`)).toBeInTheDocument();

      if (i === 0) {
        const keyHotspot = screen.getByRole('button', { name: 'PINDUTIN ANG SUSI SA LARAWAN' });
        await user.click(keyHotspot);
        expect(screen.getByText(/TAHANAN, HINDI LANG TIRAHAN\./)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /TINGNAN ULIT ANG LARAWAN/ })).toBeInTheDocument();
      }
      if (i === 1) {
        const coffeeHotspot = screen.getByRole('button', { name: 'PINDUTIN ANG TASA SA LARAWAN' });
        await user.click(coffeeHotspot);
        expect(screen.getByText(/ISANG MAINIT NA TASA/)).toBeInTheDocument();
      }

      const nextLabel = i < FUTURE_LETTERS.length - 1 ? /SUSUNOD NA LIHAM/ : /ANG HULING LIHAM/;
      await user.click(screen.getByRole('button', { name: nextLabel }));
    }

    // Screen 11 — SA NGAYON
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'BAGO ANG LAHAT NG SA WAKAS, MAY SA NGAYON.' }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /BASAHIN ANG PANALANGIN AT DEDIKASYON/ }));

    // Screen 12 — Prayer & Dedication
    await waitFor(() => {
      expect(screen.getByText('PROVERBS 16:9')).toBeInTheDocument();
    });
    expect(screen.getByText('PARA KAY JERSEY ANNE,')).toBeInTheDocument();
    expect(screen.getByText('WITH LOVE, KEITH WILHELM.')).toBeInTheDocument();

    // Restart returns to envelope
    await user.click(screen.getByRole('button', { name: 'BASAHIN ULIT' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'BUKSAN NATIN, ASAWA KO' })).toBeInTheDocument();
    });
  });

  it('supports quick-jump pill strip, keyboard arrows, and Escape-dismissible drawer', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage: 'origin', letterIndex: 0 }),
    );
    renderPage();

    // Quick-jump pill strip jumps directly to Letter 06
    const strip = screen.getByRole('navigation', { name: 'MABILIS NA PAGLIPAT NG KABANATA' });
    await user.click(within(strip).getByRole('button', { name: '06' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'SA WAKAS, MAGKAPARES SA PARESAAN' }),
      ).toBeInTheDocument();
    });

    // Keyboard ArrowRight advances to Letter 07
    await user.keyboard('{ArrowRight}');
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'SA WAKAS, KAKLASE KO NOON, KASAMA KO SA BUHAY' }),
      ).toBeInTheDocument();
    });

    // Drawer opens and closes with Escape
    const drawerBtn = screen.getByRole('button', { name: 'BUKSAN ANG TALAAN NG MGA LIHAM' });
    await user.click(drawerBtn);
    const dialog = await screen.findByRole('dialog', { name: 'TALAAN NG MGA LIHAM' });
    expect(dialog).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('recovers gracefully from corrupt or out-of-range stored progress', () => {
    window.localStorage.setItem(SA_WAKAS_META.storageKey, '{bad-json');
    const { unmount } = renderPage();
    expect(screen.getByRole('heading', { name: 'PARA SA AKING CHICAAAA' })).toBeInTheDocument();
    unmount();

    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage: 'letter', letterIndex: 999 }),
    );
    renderPage();
    expect(screen.getByRole('heading', { name: 'SA WAKAS, NASA BAHAY NA TAYO' })).toBeInTheDocument();
  });
});
