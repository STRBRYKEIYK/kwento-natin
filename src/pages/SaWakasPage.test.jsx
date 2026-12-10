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

  it('walks through the full expanded 13-letter historical journey from envelope to prayer and restart', async () => {
    const user = userEvent.setup();
    renderPage();

    // Screen 0 — Envelope
    expect(screen.getByRole('heading', { name: 'PARA SA AKING CHICAAAA' })).toBeInTheDocument();
    const soundBtn = screen.getByRole('button', { name: 'I-ON ANG MARAHANG TUNOG' });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'BUKSAN NATIN, ASAWA KO' }));

    // Prologue — Noon pa man Archive
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /ANG KASAYSAYAN NG MGA “SA WAKAS” NATIN/ })).toBeInTheDocument();
    });
    expect(screen.getByText('AUGUST 1')).toBeInTheDocument();
    expect(screen.getByText('ANOTHER SAWAKAS OFF THE LIST.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /TULOY SA DECEMBER 10, 12:07 PM/ }));

    // Screen 1B — Origin
    await waitFor(() => {
      expect(screen.getByText(/WE CLAIM IT, LORD! IN JESUS NAME, AMEN!/i)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /BASAHIN ANG PROLOGUE/ }));

    // Screen 2 — ICCT Prologue
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'YERO LANG ANG NAKITA KO' })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /TULOY SA CHAPTER I/ }));

    // Chapter I — Mga SA WAKAS na nangyari na
    await waitFor(() => {
      expect(screen.getByText('CHICOOO IN PANDACAN')).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: 'NANGYARI NA' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'IPINAPANALANGIN PA' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /SIMULAN ANG CHAPTER II/ }));

    // Chapter II — 13 Future Letters
    for (let i = 0; i < FUTURE_LETTERS.length; i += 1) {
      await waitFor(() => {
        expect(screen.getByText(`LIHAM ${i + 1} / ${FUTURE_LETTERS.length}`)).toBeInTheDocument();
      });

      // Letter 04 is Bahay (key hotspot), Letter 05 is Kape (cup hotspot)
      if (i === 3) {
        const keyHotspot = screen.getByRole('button', { name: 'PINDUTIN ANG SUSI SA LARAWAN' });
        await user.click(keyHotspot);
        expect(screen.getByText(/TAHANAN, HINDI LANG TIRAHAN\./)).toBeInTheDocument();
      }
      if (i === 4) {
        const coffeeHotspot = screen.getByRole('button', { name: 'PINDUTIN ANG TASA SA LARAWAN' });
        await user.click(coffeeHotspot);
        expect(screen.getByText(/ISANG MAINIT NA TASA/)).toBeInTheDocument();
      }

      const nextLabel = i < FUTURE_LETTERS.length - 1 ? /SUSUNOD NA LIHAM/ : /EPILOGUE · SA NGAYON →/;
      await user.click(screen.getByRole('button', { name: nextLabel }));
    }

    // Epilogue — SA NGAYON
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'BAGO ANG LAHAT NG SA WAKAS, MAY SA NGAYON.' }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /BASAHIN ANG PANALANGIN AT DEDIKASYON/ }));

    // Prayer & Dedication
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
  }, 15000);

  it('always opens on the sealed envelope first and allows resuming saved progress', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage: 'origin', letterIndex: 0 }),
    );
    renderPage();

    // Always lands on the sealed envelope first
    expect(screen.getByRole('heading', { name: 'PARA SA AKING CHICAAAA' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /IPAGPATULOY KUNG SAAN KA TUMIGIL/ }));

    // Quick-jump pill strip jumps directly to Letter 10 (Paresaan)
    const strip = await screen.findByRole('navigation', { name: 'MABILIS NA PAGLIPAT NG KABANATA' });
    await user.click(within(strip).getByRole('button', { name: '10' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'SA WAKAS, MAGKAPARES SA PARESAAN' }),
      ).toBeInTheDocument();
    });

    // Keyboard ArrowRight advances to Letter 11 (Pag-iisang dibdib)
    await user.keyboard('{ArrowRight}');
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'SA WAKAS, ANG ARAW NG ATING PAG-IISANG DIBDIB' }),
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

  it('recovers gracefully from corrupt or out-of-range stored progress', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(SA_WAKAS_META.storageKey, '{bad-json');
    const { unmount } = renderPage();
    expect(screen.getByRole('heading', { name: 'PARA SA AKING CHICAAAA' })).toBeInTheDocument();
    unmount();

    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage: 'letter', letterIndex: 999 }),
    );
    renderPage();
    await user.click(screen.getByRole('button', { name: /IPAGPATULOY KUNG SAAN KA TUMIGIL/ }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'SA WAKAS, PANGARAP NATIN NA ANG FARM' })).toBeInTheDocument();
    });
  });
});
