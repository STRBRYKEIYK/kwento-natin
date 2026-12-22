import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DoomsdayClockPage from '../pages/DoomsdayClockPage.jsx';
import JourneyPanel from './JourneyPanel.jsx';
import JourneyMap from './JourneyMap.jsx';
import { expireShares, useJourney } from './useJourney.js';
import { resolveSceneId } from './useDoomsdayWizard.js';
import { splitTextIntoPages } from './pagination.js';
import { CHAPTERS, EVENT, LETTER } from './content.js';

const BASE_TIME = Date.parse('2026-12-21T23:11:00+08:00');
const SAMPLE_ROADS = {
  attribution: '© OpenStreetMap contributors',
  license: 'https://www.openstreetmap.org/copyright',
  bounds: [120.9, 14.45, 121.25, 14.85],
  features: [
    { name: 'Marcos Highway', kind: 'trunk', points: [[121.06, 14.62], [121.11, 14.63]] },
    { name: 'Marikina Road', kind: 'primary', points: [[121.08, 14.61], [121.09, 14.65]] },
  ],
};

describe('Adaptive pagination integrity', () => {
  it('preserves 100% of every letter paragraph and chapter body across pages in exact order', () => {
    for (const budget of [95, 160, 260, 500]) {
      const letterPages = splitTextIntoPages(LETTER, budget);
      const joined = letterPages.flat().map(b => b.text).join(' ').replace(/\s+/g, ' ').trim();
      const expected = LETTER.join(' ').replace(/\s+/g, ' ').trim();
      expect(joined).toBe(expected);
    }
    for (const ch of CHAPTERS) {
      const pages = splitTextIntoPages([ch.body, ch.note].filter(Boolean), 120);
      const joined = pages.flat().map(b => b.text).join(' ').replace(/\s+/g, ' ').trim();
      const expected = [ch.body, ch.note].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      expect(joined).toBe(expected);
    }
  });
});

describe('DoomsdayClockPage zero-scroll wizard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(BASE_TIME);
    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        const s = String(url);
        if (s.includes('/time')) return { ok: true, json: async () => ({ now: Date.now() }) };
        if (s.includes('/capabilities')) return { ok: true, json: async () => ({ sharingEnabled: false }) };
        return { ok: false, status: 404, json: async () => ({}) };
      }),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('resolves all supported deep-link hashes and falls back safely for unknown hashes', () => {
    expect(resolveSceneId('')).toBe('clocks');
    expect(resolveSceneId('#clocks')).toBe('clocks');
    expect(resolveSceneId('#secret-clock')).toBe('clocks');
    expect(resolveSceneId('#screening-clock')).toBe('clocks');
    expect(resolveSceneId('#story')).toBe('chapter-promise');
    expect(resolveSceneId('#chapter-promise')).toBe('chapter-promise');
    expect(resolveSceneId('#chapter-invitation')).toBe('chapter-invitation');
    expect(resolveSceneId('#chapter-seats')).toBe('chapter-seats');
    expect(resolveSceneId('#chapter-green')).toBe('chapter-green');
    expect(resolveSceneId('#chapter-sleeps')).toBe('chapter-sleeps');
    expect(resolveSceneId('#chapter-convergence')).toBe('chapter-convergence');
    expect(resolveSceneId('#pass')).toBe('pass');
    expect(resolveSceneId('#journey')).toBe('journey');
    expect(resolveSceneId('#letter')).toBe('letter');
    expect(resolveSceneId('#unknown-section')).toBe('clocks');
  });

  it('completely removes the numbered 01–10 rail and navigates via named Menu and Continue/Back', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/doomsday-clock/']}>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );

    // No numbered 01–10 menu rail/grid anywhere
    expect(container.querySelector('.dc-step-rail')).toBeNull();
    expect(container.querySelector('.dc-step-btn')).toBeNull();
    expect(container.querySelector('.dc-progress-wrap')).toBeNull();

    // Opening clock scene shows live Date Day portal AND BOTH live clocks in the Dual-Realm HUD
    const rootPage = container.querySelector('.dc-page');
    expect(rootPage).toHaveAttribute('data-realm', 'classic');
    expect(screen.getByRole('heading', { level: 1, name: 'THE DOOMSDAY CLOCK' })).toBeInTheDocument();
    expect(screen.getAllByText('11').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('49').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('15').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('34').length).toBeGreaterThanOrEqual(1);

    // Switching to Showtime transforms the entire page into the God Emperor imperial realm
    fireEvent.click(screen.getByRole('tab', { name: /Showtime/i }));
    expect(rootPage).toHaveAttribute('data-realm', 'imperial');
    expect(screen.getAllByText('15').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('34').length).toBeGreaterThanOrEqual(2);

    // Switch back to Date Day (Classic Doom emerald realm)
    fireEvent.click(screen.getByRole('tab', { name: /Date Day/i }));
    expect(rootPage).toHaveAttribute('data-realm', 'classic');

    // Named Menu dialog opens, closes on Escape, and jumps directly to scenes
    const menuBtn = screen.getByRole('button', { name: 'Menu' });
    fireEvent.click(menuBtn);
    expect(screen.getByRole('dialog', { name: 'Go to scene' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Go to scene' })).not.toBeInTheDocument();

    // Direct jump to Chapter 5 (Two More Sleeps) via named Menu
    fireEvent.click(menuBtn);
    fireEvent.click(screen.getByRole('button', { name: 'Two More Sleeps' }));
    expect(screen.getByRole('heading', { level: 2, name: 'THE ROAD TO DOOMSDAY' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'TWO MORE SLEEPS' })).toBeInTheDocument();
    expect(screen.getByText(/after Chica spoke with Mama/i)).toBeInTheDocument();

    // Direct jump to Movie Pass via named Menu
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('link', { name: /The Doomsday Secret/i })).toHaveAttribute('href', '/doomsday-secret/');
    fireEvent.click(screen.getByRole('button', { name: 'Movie Pass' }));
    expect(screen.getByRole('heading', { level: 1, name: 'OUR MOVIE DATE' })).toBeInTheDocument();
    expect(screen.getByText('G1 & G2')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /official theatrical poster/i })).toBeInTheDocument();

    // Direct jump to Letter via named Menu
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('button', { name: 'The Letter' }));
    expect(screen.getByRole('heading', { level: 1, name: 'ISANG LIHAM MULA KAY CHICOOO' })).toBeInTheDocument();

    // Single /time request across all scene switches
    expect(fetch.mock.calls.filter(c => String(c[0]).includes('/time'))).toHaveLength(1);
    expect(screen.getAllByRole('link', { name: /Library/i })[0]).toHaveAttribute(
      'href',
      '/?book=regalo&p=14',
    );
  });

  it('switches clock phase copy without forcibly jumping away from another active scene', async () => {
    vi.setSystemTime(Date.parse('2026-12-23T10:59:58+08:00'));
    render(
      <MemoryRouter initialEntries={['/doomsday-clock/#letter']}>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'ISANG LIHAM MULA KAY CHICOOO' })).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole('heading', { level: 1, name: 'ISANG LIHAM MULA KAY CHICOOO' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/IT'S DOOMSDAY!/i);
  });

  it('plays real Firebase Storage MP3 clock tick on Scene 1 and switches to atmosphere track on chapters', () => {
    const instances = [];
    const MockAudio = vi.fn(function MockAudio(src) {
      this.src = src;
      this.loop = false;
      this.preload = 'auto';
      this.volume = 1;
      this.paused = true;
      this.play = vi.fn(() => {
        this.paused = false;
        return Promise.resolve();
      });
      this.pause = vi.fn(() => {
        this.paused = true;
      });
      instances.push(this);
    });
    vi.stubGlobal('Audio', MockAudio);

    render(
      <MemoryRouter initialEntries={['/doomsday-clock/']}>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );

    const soundBtn = screen.getByRole('button', { name: /Mute Doomsday ambience/i });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    expect(instances).toHaveLength(2);
    const [clockEl, ambientEl] = instances;
    expect(clockEl.src).toContain('firebasestorage.googleapis.com');
    expect(ambientEl.src).toContain('firebasestorage.googleapis.com');
    expect(clockEl.src).toContain('6c8aff25089f0a8f54fd400eacca859aaa7a219677d37d373dd036e6d6c9b5ba.mp3');
    expect(ambientEl.src).toContain('82d7017de2d5e863caac609aedcf9b6324a528bcc59983628c457638fd0ca9b2.mp3');
    expect(clockEl.volume).toBe(1.0);
    expect(clockEl.play).toHaveBeenCalled();
    expect(ambientEl.paused).toBe(true);

    // Navigating to a chapter pauses the countdown track and plays the softer secondary tick.
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('button', { name: 'The Promise' }));
    expect(clockEl.paused).toBe(true);
    expect(ambientEl.play).toHaveBeenCalled();
    expect(ambientEl.paused).toBe(false);
    expect(ambientEl.volume).toBe(0.42);

    // Muting pauses both tracks cleanly; re-enabling resumes the active track.
    fireEvent.click(soundBtn);
    expect(soundBtn).toHaveAttribute('aria-pressed', 'false');
    expect(clockEl.paused).toBe(true);
    expect(ambientEl.paused).toBe(true);

    fireEvent.click(soundBtn);
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    expect(ambientEl.paused).toBe(false);
  });

  it('keeps global STOP SHARING bar visible and functional from non-Journey scenes', async () => {
    const now = Date.now();
    const watchPosition = vi.fn(() => 4);
    const clearWatch = vi.fn();
    let stopped = false;

    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        const s = String(url);
        if (s.includes('/time')) return { ok: true, json: async () => ({ now }) };
        if (s.includes('/capabilities')) return { ok: true, json: async () => ({ sharingEnabled: true }) };
        if (s.includes('/share/stop')) {
          stopped = true;
          return {
            ok: true,
            json: async () => ({
              now,
              role: 'chico',
              csrf: 'c',
              sessionExpiresAt: now + 3600000,
              own: null,
              shares: [{ role: 'chico', status: 'not-sharing' }],
            }),
          };
        }
        return {
          ok: true,
          json: async () => ({
            now,
            role: 'chico',
            csrf: 'c',
            sessionExpiresAt: now + 3600000,
            own: stopped ? null : { leaseId: 'lease-active', expiresAt: now + 3600000 },
            shares: [{ role: 'chico', status: stopped ? 'not-sharing' : 'waiting', expiresAt: now + 3600000 }],
          }),
        };
      }),
    );
    vi.stubGlobal('navigator', {
      onLine: true,
      geolocation: { watchPosition, clearWatch },
      permissions: { query: vi.fn(async () => ({ state: 'granted', onchange: null })) },
    });

    render(
      <MemoryRouter initialEntries={['/doomsday-clock/#letter']}>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );

    const stopBtn = await screen.findByRole('button', { name: 'STOP SHARING' });
    expect(watchPosition).toHaveBeenCalledTimes(1);
    fireEvent.click(stopBtn);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'STOP SHARING' })).not.toBeInTheDocument());
    expect(clearWatch).toHaveBeenCalled();
  });
});

describe('JourneyPanel & JourneyMap focused views', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders unavailable state honestly and allows retrying', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ sharingEnabled: false }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <JourneyPanel event={EVENT} />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Private sharing is not ready yet.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it('supports focused Map/Status/Share views with disclosure before enabling and zero raw coords', async () => {
    const now = Date.parse('2026-12-22T12:00:00+08:00');
    const mockFetch = vi.fn(async (url, opts) => {
      const s = String(url);
      if (s.includes('/capabilities')) return { ok: true, json: async () => ({ sharingEnabled: true }) };
      if (s.includes('/manila-roads.json')) return { ok: true, json: async () => SAMPLE_ROADS };
      if (s.includes('/journey/session')) {
        expect(JSON.parse(opts.body).code).toBe('0123');
        return { ok: true, json: async () => ({ ok: true }) };
      }
      if (s.includes('/journey/state')) {
        if (mockFetch.mock.calls.filter(c => String(c[0]).includes('/journey/session')).length === 0) {
          return { ok: false, status: 401, json: async () => ({ error: 'sign_in_required' }) };
        }
        return {
          ok: true,
          json: async () => ({
            now,
            role: 'chica',
            csrf: 'csrf-token',
            sessionExpiresAt: now + 3600000,
            own: null,
            shares: [
              {
                role: 'chico',
                status: 'last-known',
                expiresAt: now + 3600000,
                checkIn: 'on-my-way',
                fix: {
                  lat: 14.63,
                  lng: 121.09,
                  accuracyMeters: 1000,
                  capturedAt: now - 300000,
                  receivedAt: now - 300000,
                },
              },
              { role: 'chica', status: 'not-sharing' },
            ],
          }),
        };
      }
      if (s.includes('/journey/share/start')) {
        const body = JSON.parse(opts.body);
        expect(body.durationMinutes).toBe(1440);
        return {
          ok: true,
          json: async () => ({
            now,
            role: 'chica',
            csrf: 'csrf-token',
            sessionExpiresAt: now + 3600000,
            own: { leaseId: 'lease-1', expiresAt: now + 3600000 },
            shares: [
              { role: 'chico', status: 'not-sharing' },
              { role: 'chica', status: 'waiting', expiresAt: now + 3600000, checkIn: null },
            ],
          }),
        };
      }
      if (s.includes('/journey/share/stop')) {
        return {
          ok: true,
          json: async () => ({
            now,
            role: 'chica',
            csrf: 'csrf-token',
            sessionExpiresAt: now + 3600000,
            own: null,
            shares: [
              { role: 'chico', status: 'not-sharing' },
              { role: 'chica', status: 'not-sharing' },
            ],
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });
    vi.stubGlobal('fetch', mockFetch);
    vi.stubGlobal('navigator', {
      onLine: true,
      geolocation: { watchPosition: vi.fn(() => 1), clearWatch: vi.fn() },
    });

    const { container } = render(
      <MemoryRouter>
        <JourneyPanel event={EVENT} />
      </MemoryRouter>,
    );

    const signInBtn = await screen.findByRole('button', { name: 'Sign In' });
    expect(screen.getByLabelText('Private invitation code')).toHaveAttribute('maxLength', '4');
    expect(screen.getByLabelText('Private invitation code')).toHaveAttribute('inputMode', 'numeric');
    fireEvent.change(screen.getByLabelText('Private invitation code'), {
      target: { value: '0123' },
    });
    expect(signInBtn).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(signInBtn).not.toBeDisabled();
    fireEvent.click(signInBtn);

    expect(await screen.findByText('CHICAAAA')).toBeInTheDocument();
    expect(navigator.geolocation.watchPosition).not.toHaveBeenCalled();
    expect(await screen.findByText(/OpenStreetMap contributors/)).toBeInTheDocument();
    expect(container.textContent).not.toContain('14.63');
    expect(container.textContent).not.toContain('121.09');

    // Status tab shows LAST KNOWN — NOT LIVE
    fireEvent.click(screen.getByRole('tab', { name: 'Status' }));
    expect(screen.getByText('LAST KNOWN — NOT LIVE')).toBeInTheDocument();

    // Share tab pages through informed consent disclosure BEFORE enabling SHARE MY LOCATION
    fireEvent.click(screen.getByRole('tab', { name: 'Share' }));
    while (screen.queryByRole('button', { name: 'SHARE MY LOCATION' }) === null) {
      fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    }
    expect(screen.getByText('Up to 24 hours')).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'SHARE MY LOCATION' }));
    expect(await screen.findByRole('button', { name: 'STOP SHARING' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'STOP SHARING' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'STOP SHARING' })).not.toBeInTheDocument());
  });

  it('shows out-of-coverage notice when an authorized fix lies outside Metro Manila bounds', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => SAMPLE_ROADS })));
    const now = Date.now();
    render(
      <JourneyMap
        now={now}
        shares={[
          {
            role: 'chico',
            status: 'live',
            expiresAt: now + 60000,
            fix: { lat: 10.31, lng: 123.89, accuracyMeters: 100, capturedAt: now, receivedAt: now },
          },
        ]}
      />,
    );
    expect(await screen.findByText(/Out of local map coverage: CHICOOO/)).toBeInTheDocument();
  });
});

describe('useJourney lifecycle & expiry helpers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('degrades live fix to coarse last-known at 2 min and removes fix at 30 min', () => {
    const base = 1_000_000_000;
    const sample = [
      {
        role: 'chico',
        status: 'live',
        expiresAt: base + 4_000_000,
        fix: { lat: 14.6234, lng: 121.0846, accuracyMeters: 50, capturedAt: base, receivedAt: base },
      },
    ];
    const lk = expireShares(sample, base + 125_000)[0];
    expect(lk.status).toBe('last-known');
    expect(lk.fix.lat).toBe(14.62);
    expect(lk.fix.lng).toBe(121.08);
    expect(lk.fix.accuracyMeters).toBe(1000);

    const gone = expireShares(sample, base + 1_805_000)[0];
    expect(gone.status).toBe('no-recent-update');
    expect(gone.fix).toBeUndefined();
  });

  it('pauses watch on unmount without revoking the server lease so automatic resume works', async () => {
    const now = Date.now();
    const stopCalls = [];
    const clearWatch = vi.fn();
    const watchPosition = vi.fn(() => 7);

    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        const s = String(url);
        if (s.includes('/capabilities')) return { ok: true, json: async () => ({ sharingEnabled: true }) };
        if (s.includes('/share/stop')) {
          stopCalls.push(s);
          return { ok: true, json: async () => ({ now, role: 'chico', csrf: 'c', own: null, shares: [] }) };
        }
        return {
          ok: true,
          json: async () => ({
            now,
            role: 'chico',
            csrf: 'c',
            sessionExpiresAt: now + 3600000,
            own: { leaseId: 'lease-1', expiresAt: now + 3600000 },
            shares: [{ role: 'chico', status: 'waiting', expiresAt: now + 3600000 }],
          }),
        };
      }),
    );
    vi.stubGlobal('navigator', {
      onLine: true,
      geolocation: { watchPosition, clearWatch },
      permissions: { query: vi.fn(async () => ({ state: 'granted', onchange: null })) },
    });

    const { unmount } = renderHook(() => useJourney());
    await waitFor(() => expect(watchPosition).toHaveBeenCalledTimes(1));
    act(() => unmount());
    expect(clearWatch).toHaveBeenCalledTimes(1);
    expect(stopCalls).toHaveLength(0);
  });

  it('never calls geolocation on a fresh unauthenticated page', async () => {
    const watchPosition = vi.fn(() => 1);
    const getCurrentPosition = vi.fn();
    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        if (String(url).includes('/capabilities')) {
          return { ok: true, json: async () => ({ sharingEnabled: true }) };
        }
        return { ok: false, status: 401, json: async () => ({ error: 'sign_in_required' }) };
      }),
    );
    vi.stubGlobal('navigator', {
      onLine: true,
      geolocation: { watchPosition, clearWatch: vi.fn(), getCurrentPosition },
    });

    renderHook(() => useJourney());
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(watchPosition).not.toHaveBeenCalled();
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('suppresses multi-tab stop race and stale in-flight state until a new lease starts', async () => {
    const channels = [];
    class FakeBroadcastChannel {
      constructor(name) {
        this.name = name;
        this.onmessage = null;
        channels.push(this);
      }
      postMessage(data) {
        for (const ch of channels) {
          if (ch !== this && ch.name === this.name) ch.onmessage?.({ data });
        }
      }
      close() {}
    }
    vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel);

    const now = Date.now();
    let resolveDelayedState;
    let stateCallCount = 0;
    const watchPosition = vi.fn(() => 9);
    const clearWatch = vi.fn();

    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        const s = String(url);
        if (s.includes('/capabilities')) return { ok: true, json: async () => ({ sharingEnabled: true }) };
        if (s.includes('/share/start')) {
          return {
            ok: true,
            json: async () => ({
              now,
              role: 'chico',
              csrf: 'c',
              sessionExpiresAt: now + 3600000,
              own: { leaseId: 'lease-new', expiresAt: now + 3600000 },
              shares: [{ role: 'chico', status: 'waiting', expiresAt: now + 3600000 }],
            }),
          };
        }
        if (s.includes('/share/stop')) {
          return {
            ok: true,
            json: async () => ({ now, role: 'chico', csrf: 'c', sessionExpiresAt: now + 3600000, own: null, shares: [] }),
          };
        }
        stateCallCount++;
        if (stateCallCount === 1) {
          return {
            ok: true,
            json: async () => ({
              now,
              role: 'chico',
              csrf: 'c',
              sessionExpiresAt: now + 3600000,
              own: { leaseId: 'lease-old', expiresAt: now + 3600000 },
              shares: [{ role: 'chico', status: 'waiting', expiresAt: now + 3600000 }],
            }),
          };
        }
        return new Promise(resolve => {
          resolveDelayedState = () =>
            resolve({
              ok: true,
              json: async () => ({
                now,
                role: 'chico',
                csrf: 'c',
                sessionExpiresAt: now + 3600000,
                own: { leaseId: 'lease-old', expiresAt: now + 3600000 },
                shares: [{ role: 'chico', status: 'waiting', expiresAt: now + 3600000 }],
              }),
            });
        });
      }),
    );
    vi.stubGlobal('navigator', {
      onLine: true,
      geolocation: { watchPosition, clearWatch },
      permissions: { query: vi.fn(async () => ({ state: 'granted', onchange: null })) },
    });

    const { result } = renderHook(() => useJourney());
    await waitFor(() => expect(watchPosition).toHaveBeenCalledTimes(1));

    act(() => {
      const tabA = new FakeBroadcastChannel('doomsday-journey');
      tabA.postMessage({ type: 'stop', role: 'chico', leaseId: 'lease-old' });
    });
    expect(result.current.session?.own).toBeNull();
    expect(clearWatch).toHaveBeenCalled();

    act(() => {
      channels[0].onmessage?.({ data: { type: 'stopped', role: 'chico', leaseId: 'lease-old' } });
    });
    await waitFor(() => expect(resolveDelayedState).toBeTypeOf('function'));
    await act(async () => {
      resolveDelayedState();
      await Promise.resolve();
    });
    expect(watchPosition).toHaveBeenCalledTimes(1);
    expect(result.current.session?.own).toBeNull();

    await act(async () => {
      await result.current.start(240);
    });
    expect(watchPosition).toHaveBeenCalledTimes(2);
    expect(result.current.session?.own?.leaseId).toBe('lease-new');
  });
});
