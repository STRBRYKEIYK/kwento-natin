import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DoomsdaySecretPage from '../pages/DoomsdaySecretPage.jsx';
import { API_REVEAL_URL, API_STATUS_URL, INVITATION_MS, UNLOCK_MS } from './public-config.js';

// Strictly spoiler-free synthetic mock payload.
function makeRevealPayload({ modelAvailable = false } = {}) {
  return {
    eyebrow: 'SYNTHETIC DUO',
    title: 'TEST DUO EXHIBIT',
    pairHeadline: 'PARTNER A × PARTNER B',
    pairSubhead: 'ONE FOR YOU. ONE FOR ME.',
    productLabel: 'Synthetic Keepsake Item',
    shortNote: 'Synthetic note text for UI verification.',
    pairCaption: 'Synthetic pair visualization.',
    attribution: 'Synthetic attribution line.',
    gallery: [
      { id: 'v1', label: 'Angle', url: '/date/api/doomsday-secret/asset/v1', w: 100, h: 100, alt: 'Synthetic view 1' },
      { id: 'v2', label: 'Front', url: '/date/api/doomsday-secret/asset/v2', w: 100, h: 100, alt: 'Synthetic view 2' },
      { id: 'v3', label: 'Back', url: '/date/api/doomsday-secret/asset/v3', w: 100, h: 100, alt: 'Synthetic view 3' },
      { id: 'v4', label: 'Emblem', url: '/date/api/doomsday-secret/asset/v4', w: 100, h: 100, alt: 'Synthetic view 4' },
    ],
    model: {
      available: modelAvailable,
      id: 'm1',
      url: '/date/api/doomsday-secret/asset/m1',
      posterUrl: '/date/api/doomsday-secret/asset/v1',
      alt: 'Synthetic 3D preview',
    },
    storyDiptych: {
      eyebrow: 'DEC 22 · TWO SURPRISES',
      title: 'TWO SYNTHETIC SPOILERS',
      subtitle: 'Synthetic subtitle.',
      items: [
        { id: 's1', owner: 'FIRST', caption: 'Synthetic first card.', url: '/date/api/doomsday-secret/asset/s1', alt: 'Synthetic s1', w: 100, h: 120 },
        { id: 's2', owner: 'SECOND', caption: 'Synthetic second card.', url: '/date/api/doomsday-secret/asset/s2', alt: 'Synthetic s2', w: 100, h: 120 },
      ],
    },
    letterTitle: 'Synthetic Letter Title',
    letterParagraphs: [
      { kind: 'body', text: 'Synthetic paragraph one.' },
      { kind: 'signoff', text: 'Synthetic signoff.' },
    ],
  };
}

function mount() {
  return render(
    <MemoryRouter initialEntries={['/doomsday-secret/']}>
      <DoomsdaySecretPage />
    </MemoryRouter>,
  );
}

describe('DoomsdaySecretPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(INVITATION_MS);
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows 14:49:00 and keeps reveal button disabled at 11:11 PM Dec 22 with spoiler-free copy', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        if (String(url).includes(API_STATUS_URL)) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ ok: true, serverNowMs: INVITATION_MS, unlockAtMs: UNLOCK_MS, phase: 'locked' }),
          };
        }
        return { ok: false, status: 403, json: async () => ({ ok: false, error: 'locked' }) };
      }),
    );

    const { container } = mount();

    await waitFor(() => {
      expect(screen.getByText('Verified Philippine time')).toBeInTheDocument();
    });

    expect(screen.getByRole('heading', { level: 1, name: 'THE DOOMSDAY SECRET' })).toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
    expect(screen.getByText('49')).toBeInTheDocument();
    expect(screen.getByText('00')).toBeInTheDocument();

    const btn = screen.getByRole('button', { name: /REVEAL SURPRISE/i });
    expect(btn).toBeDisabled();
    expect(screen.getByText(/MABUBUKSAN BUKAS, EXACTLY 2:00 PM PHT/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('href', '/?book=regalo&p=15');
    expect(screen.getByRole('button', { name: 'Play ambience' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('AVENGERS: DOOMSDAY TIMELINE')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Screening Clock →' })).toHaveAttribute('href', '/doomsday-clock/#screening-clock');

    // Interactive Classified Vault Dossier
    expect(screen.getByRole('heading', { level: 3, name: 'THE COLOR SHE CHOSE' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /FILE 02/i }));
    expect(screen.getByRole('heading', { level: 3, name: 'TWO SPOILERS, ONE DATE' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /FILE 03/i }));
    expect(screen.getByRole('heading', { level: 3, name: 'RULES OF THE VAULT' })).toBeInTheDocument();

    // Interactive 11:11 Guess Seal
    fireEvent.change(screen.getByLabelText('Type your guess for the surprise'), {
      target: { value: 'Isang Doomsday keepsake' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'SEAL MY GUESS' }));
    expect(screen.getByText('SEALED FOR 2:00 PM CHECK')).toBeInTheDocument();
    expect(screen.getByText('“Isang Doomsday keepsake”')).toBeInTheDocument();

    const forbidden = new RegExp(
      ['cGVuc2hvcHBl', 'ZG9vbSBkb2VzIG5vdCBiZWc=', 'bWF0Y2hpbmcgY2Fw']
        .map(b => atob(b))
        .join('|'),
      'i',
    );
    expect(container.textContent).not.toMatch(forbidden);
  });

  it('shows 00:00:01 one second before unlock and stays disabled', async () => {
    const oneSecBefore = UNLOCK_MS - 1000;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, serverNowMs: oneSecBefore, unlockAtMs: UNLOCK_MS, phase: 'locked' }),
      })),
    );

    mount();
    await waitFor(() => {
      expect(screen.getByText('01')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /REVEAL SURPRISE/i })).toBeDisabled();
  });

  it('keeps button disabled when server is offline/unverified even if device clock is past 2:00 PM', async () => {
    vi.setSystemTime(UNLOCK_MS + 60_000);
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('network down'); }));

    mount();
    await waitFor(() => {
      expect(screen.getByText(/Offline — time unverified/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /REVEAL SURPRISE/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Check again' })).toBeInTheDocument();
  });

  it('does not auto-open at 2:00 PM; explicit click opens ceremony, gallery, diptych, letter, and optional 3D toggle', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    const fetchMock = vi.fn(async url => {
      const s = String(url);
      if (s.includes(API_STATUS_URL)) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ ok: true, serverNowMs: UNLOCK_MS, unlockAtMs: UNLOCK_MS, phase: 'ready' }),
        };
      }
      if (s.includes(API_REVEAL_URL)) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            serverNowMs: UNLOCK_MS,
            unlockAtMs: UNLOCK_MS,
            phase: 'ready',
            reveal: makeRevealPayload({ modelAvailable: true }),
          }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });
    vi.stubGlobal('fetch', fetchMock);

    window.localStorage.setItem('chica.doomsday-secret.guess', 'Something green');
    try {
      mount();
      await waitFor(() => {
        expect(screen.getByText('READY NA POO, ASAWAAAA!')).toBeInTheDocument();
      });

      // Content must NOT auto-open before button click.
      expect(screen.queryByText('TEST DUO EXHIBIT')).not.toBeInTheDocument();

      const btn = screen.getByRole('button', { name: /REVEAL SURPRISE/i });
      expect(btn).toBeEnabled();
      fireEvent.click(btn);

      // Reduced motion skips ceremony directly to revealed exhibit.
      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1, name: 'TEST DUO EXHIBIT' })).toBeInTheDocument();
      });

      expect(screen.getByText('“Something green”')).toBeInTheDocument();

      expect(screen.getByText('Synthetic Keepsake Item')).toBeInTheDocument();
      expect(screen.getByText('TWO SYNTHETIC SPOILERS')).toBeInTheDocument();
      expect(screen.getByText('Synthetic Letter Title')).toBeInTheDocument();
      expect(screen.getByText('Synthetic paragraph one.')).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Photos' })).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('tab', { name: '360° 3D View' })).toBeInTheDocument();

      // Switch gallery view thumbnail
      fireEvent.click(screen.getByRole('button', { name: 'Front' }));
      expect(screen.getByRole('button', { name: 'Front' })).toHaveAttribute('aria-pressed', 'true');

      // Replay reveal works without re-locking or losing state
      fireEvent.click(screen.getByRole('button', { name: 'Replay reveal' }));
      expect(screen.getByRole('heading', { level: 1, name: 'TEST DUO EXHIBIT' })).toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('prevents duplicate POST /reveal clicks and hides 3D toggle when model is unavailable', async () => {
    let resolveReveal;
    const revealCalls = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(url => {
        const s = String(url);
        if (s.includes(API_STATUS_URL)) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ ok: true, serverNowMs: UNLOCK_MS, unlockAtMs: UNLOCK_MS, phase: 'ready' }),
          });
        }
        if (s.includes(API_REVEAL_URL)) {
          revealCalls.push(s);
          return new Promise(resolve => {
            resolveReveal = resolve;
          });
        }
        return Promise.resolve({ ok: false, status: 404, json: async () => ({}) });
      }),
    );

    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    try {
      mount();
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /REVEAL SURPRISE/i })).toBeEnabled();
      });

      const btn = screen.getByRole('button', { name: /REVEAL SURPRISE/i });
      fireEvent.click(btn);
      fireEvent.click(btn);
      expect(revealCalls).toHaveLength(1);

      await act(async () => {
        resolveReveal({
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            serverNowMs: UNLOCK_MS,
            unlockAtMs: UNLOCK_MS,
            phase: 'ready',
            reveal: makeRevealPayload({ modelAvailable: false }),
          }),
        });
      });

      // Skip ceremony animation immediately
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Skip animation' })).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole('button', { name: 'Skip animation' }));

      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1, name: 'TEST DUO EXHIBIT' })).toBeInTheDocument();
      });
      expect(screen.queryByRole('tab', { name: /360° 3D View/i })).not.toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('recovers cleanly to ready state with retry on transient reveal error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        const s = String(url);
        if (s.includes(API_STATUS_URL)) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ ok: true, serverNowMs: UNLOCK_MS, unlockAtMs: UNLOCK_MS, phase: 'ready' }),
          };
        }
        return { ok: false, status: 503, json: async () => ({ ok: false, error: 'unavailable' }) };
      }),
    );

    mount();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /REVEAL SURPRISE/i })).toBeEnabled();
    });

    fireEvent.click(screen.getByRole('button', { name: /REVEAL SURPRISE/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Hindi pa nabuksan ang vault/i);
    });
    expect(screen.getByRole('button', { name: /REVEAL SURPRISE/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Subukan ulit' })).toBeInTheDocument();
  });
});
