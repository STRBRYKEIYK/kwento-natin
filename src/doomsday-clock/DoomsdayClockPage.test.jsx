import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DoomsdayClockPage from '../pages/DoomsdayClockPage.jsx';
import JourneyPanel from './JourneyPanel.jsx';
import JourneyMap from './JourneyMap.jsx';
import { expireShares, useJourney } from './useJourney.js';
import { resolveSceneId } from './useDoomsdayWizard.js';
import { EVENT } from './content.js';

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

describe('DoomsdayClockPage wizard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(BASE_TIME);
    vi.stubGlobal(
      'fetch',
      vi.fn(async url => {
        const s = String(url);
        if (s.includes('/time')) {
          return { ok: true, json: async () => ({ now: Date.now() }) };
        }
        if (s.includes('/capabilities')) {
          return { ok: true, json: async () => ({ sharingEnabled: false }) };
        }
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

  it('renders only one active scene at a time and moves through all scenes with single /time fetch', async () => {
    render(
      <MemoryRouter initialEntries={['/doomsday-clock/']}>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );

    // Scene 1: Clocks only — inactive story/pass/letter headings must NOT exist in DOM
    expect(screen.getByRole('heading', { level: 1, name: 'THE DOOMSDAY CLOCK' })).toBeInTheDocument();
    expect(screen.getAllByText('01').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('49')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('34')).toBeInTheDocument();
    expect(screen.queryByText('ISANG LIHAM MULA KAY CHICOOO')).not.toBeInTheDocument();
    expect(screen.queryByText('OUR MOVIE DATE')).not.toBeInTheDocument();
    expect(screen.queryByText('Babawi Tayo Next Time')).not.toBeInTheDocument();

    const initialTimeCalls = fetch.mock.calls.filter(c => String(c[0]).includes('/time')).length;
    expect(initialTimeCalls).toBe(1);

    // Advance into Scene 2: THE PROMISE
    fireEvent.click(screen.getByRole('button', { name: /Simulan: The Road to Doomsday/i }));
    expect(screen.getByRole('heading', { level: 2, name: 'THE ROAD TO DOOMSDAY' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'THE PROMISE' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Scene 2: THE PROMISE' })).toHaveAttribute('aria-current', 'step');
    expect(screen.queryByRole('heading', { level: 1, name: 'THE DOOMSDAY CLOCK' })).not.toBeInTheDocument();

    // Jump through Chapter 4 (Doomsday Green) and Chapter 5 (Two More Sleeps) — natural Taglish copy, no review disclaimers
    fireEvent.click(screen.getByRole('button', { name: 'Scene 5: DOOMSDAY GREEN' }));
    const greenHeading = screen.getByRole('heading', { level: 1, name: 'DOOMSDAY GREEN' });
    expect(greenHeading).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/walang final matching look na inaangkin/i);

    fireEvent.click(screen.getByRole('button', { name: 'Scene 6: TWO MORE SLEEPS' }));
    expect(screen.getByRole('heading', { level: 1, name: 'TWO MORE SLEEPS' })).toBeInTheDocument();
    expect(screen.getByText(/after Chica spoke with Mama/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Curated celebration/i);

    // Jump directly to Movie Pass scene
    fireEvent.click(screen.getByRole('button', { name: 'Pass' }));
    expect(screen.getByRole('heading', { level: 1, name: 'OUR MOVIE DATE' })).toBeInTheDocument();
    expect(screen.getByText('SM City Marikina · Cinema 4')).toBeInTheDocument();
    expect(screen.getByText('G1 & G2')).toBeInTheDocument();
    expect(screen.getByText(/Two classic cheeseburgers/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /official theatrical poster/i })).toBeInTheDocument();

    // Jump directly to Letter without stepping through Journey
    fireEvent.click(screen.getByRole('button', { name: 'Letter' }));
    expect(screen.getByRole('heading', { level: 1, name: 'ISANG LIHAM MULA KAY CHICOOO' })).toBeInTheDocument();

    // Navigating through scenes did NOT trigger duplicate /time requests
    const finalTimeCalls = fetch.mock.calls.filter(c => String(c[0]).includes('/time')).length;
    expect(finalTimeCalls).toBe(1);

    for (const link of screen.getAllByRole('link', { name: /Library/i })) {
      expect(link).toHaveAttribute('href', '/?book=regalo&p=14');
    }
  });

  it('switches clock phase copy without forcibly jumping away from another active scene', async () => {
    vi.setSystemTime(Date.parse('2026-12-22T23:59:58+08:00'));
    render(
      <MemoryRouter initialEntries={['/doomsday-clock/#letter']}>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'ISANG LIHAM MULA KAY CHICOOO' })).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    // Still reading Letter — never forcibly jumped to clocks
    expect(screen.getByRole('heading', { level: 1, name: 'ISANG LIHAM MULA KAY CHICOOO' })).toBeInTheDocument();
    // Phase announced politely once
    expect(screen.getByRole('status')).toHaveTextContent(/IT'S DOOMSDAY!/i);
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
    expect(screen.getByRole('heading', { level: 1, name: 'ISANG LIHAM MULA KAY CHICOOO' })).toBeInTheDocument();
    expect(watchPosition).toHaveBeenCalledTimes(1);

    fireEvent.click(stopBtn);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'STOP SHARING' })).not.toBeInTheDocument());
    expect(clearWatch).toHaveBeenCalled();
  });

  it('switches copy cleanly at Manila midnight, showtime, and memory phases', () => {
    vi.setSystemTime(Date.parse('2026-12-23T00:00:00+08:00'));
    const { unmount } = render(
      <MemoryRouter>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("IT'S DOOMSDAY!").length).toBeGreaterThanOrEqual(1);
    unmount();

    vi.setSystemTime(Date.parse('2026-12-23T14:45:00+08:00'));
    const showtimeView = render(
      <MemoryRouter>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );
    expect(screen.getAllByText('SHOWTIME NA!').length).toBeGreaterThanOrEqual(1);
    showtimeView.unmount();

    vi.setSystemTime(Date.parse('2026-12-24T00:00:01+08:00'));
    render(
      <MemoryRouter>
        <DoomsdayClockPage />
      </MemoryRouter>,
    );
    expect(screen.getAllByText('ISANG ARAW NA PAGBABALIKAN NATIN').length).toBeGreaterThanOrEqual(1);
  });
});

describe('JourneyPanel & JourneyMap', () => {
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

  it('requires agreement checkbox before signing in and never prints raw coordinates when signed in', async () => {
    const now = Date.parse('2026-12-22T12:00:00+08:00');
    const mockFetch = vi.fn(async (url, opts) => {
      const s = String(url);
      if (s.includes('/capabilities')) return { ok: true, json: async () => ({ sharingEnabled: true }) };
      if (s.includes('/manila-roads.json')) return { ok: true, json: async () => SAMPLE_ROADS };
      if (s.includes('/journey/session')) return { ok: true, json: async () => ({ ok: true }) };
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
        expect(body.durationMinutes).toBe(240);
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
    const codeInput = screen.getByLabelText('Private invitation code');
    const checkbox = screen.getByRole('checkbox');

    fireEvent.change(codeInput, { target: { value: 'a'.repeat(43) } });
    expect(signInBtn).toBeDisabled();
    fireEvent.click(checkbox);
    expect(signInBtn).not.toBeDisabled();
    fireEvent.click(signInBtn);

    expect(await screen.findByText('Signed in as CHICAAAA')).toBeInTheDocument();
    expect(screen.getAllByText('LAST KNOWN — NOT LIVE').length).toBeGreaterThanOrEqual(1);
    expect(container.textContent).not.toContain('14.63');
    expect(container.textContent).not.toContain('121.09');
    expect(await screen.findByText(/OpenStreetMap contributors/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'SHARE MY LOCATION' }));
    expect(await screen.findByRole('button', { name: 'STOP SHARING' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'STOP SHARING' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'SHARE MY LOCATION' })).toBeInTheDocument());
  });

  it('shows out-of-coverage notice when an authorized fix lies outside Metro Manila bounds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => SAMPLE_ROADS })),
    );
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
    expect(screen.getByRole('button', { name: 'Zoom in map' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset Cinema' })).toBeInTheDocument();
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
