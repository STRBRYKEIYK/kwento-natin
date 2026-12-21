import { useEffect, useRef, useState } from 'react';
import { DEFAULT_SHARING_MINUTES } from '../../functions/src/shared/journey-policy.js';

const PATH = '/date/api/doomsday-clock/journey';
const MESSAGES = {
  sign_in_required: 'Enter your four-digit private code to open the journey.',
  invalid_invitation: 'That private code is incorrect or unavailable. Check the code and try again.',
  pin_locked: 'Too many incorrect code attempts. Ask Chico to reset private sign-in.',
  setup_required: 'Private journey setup is not ready yet.',
  event_ended: 'This event’s sharing window has ended.',
  session_expired: 'Your private session has expired. Sign in with a new invitation.',
  origin: 'Please open this page on chica.keicodes.dev.',
  csrf: 'Your session changed. Refresh before continuing.',
  lease_expired: 'Sharing has expired or was stopped. Enable it again when you are ready.',
  try_later: 'Too many attempts. Please try again in 15 minutes.',
};

export function expireShares(shares, now) {
  return shares.map(share => {
    if (!share.expiresAt || share.expiresAt <= now) return { role: share.role, status: 'not-sharing' };
    if (!share.fix) return share;
    const age = now - Math.min(share.fix.receivedAt, share.fix.capturedAt);
    if (age >= 1800000) {
      const { fix, ...rest } = share;
      return { ...rest, status: 'no-recent-update' };
    }
    if (age >= 120000) {
      return {
        ...share,
        status: 'last-known',
        fix: {
          ...share.fix,
          lat: Math.round(share.fix.lat * 100) / 100,
          lng: Math.round(share.fix.lng * 100) / 100,
          accuracyMeters: Math.max(1000, share.fix.accuracyMeters),
        },
      };
    }
    return share;
  });
}

export function useJourney() {
  const [capability, setCapability] = useState('loading');
  const [session, setSession] = useState(null);
  const [shares, setShares] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [watching, setWatching] = useState(false);
  const [permissionState, setPermissionState] = useState('not-sharing');
  const [now, setNow] = useState(Date.now());
  const ref = useRef({
    session: null,
    mounted: true,
    watch: null,
    permission: null,
    channel: null,
    pendingStop: false,
    lastSent: 0,
    generation: 0,
    stateEpoch: 0,
    revokedLeases: new Set(),
    anchor: null,
    acquiring: false,
    releaseLock: null,
    controllers: new Set(),
  });

  const synchronized = () => {
    const a = ref.current.anchor;
    return a ? a.now + performance.now() - a.performance : Date.now();
  };

  const clearWatch = () => {
    const r = ref.current;
    r.generation++;
    if (r.watch !== null) {
      navigator.geolocation?.clearWatch(r.watch);
      r.watch = null;
    }
    r.releaseLock?.();
    r.releaseLock = null;
    r.acquiring = false;
    if (r.mounted) setWatching(false);
  };

  const adopt = (data, requestEpoch = null) => {
    const r = ref.current;
    if (!r.mounted || r.pendingStop) return;
    if (requestEpoch !== null && requestEpoch !== r.stateEpoch) return;
    if (Number.isFinite(data.now)) {
      r.anchor = { now: data.now, performance: performance.now() };
      setNow(data.now);
    }
    if (data.role) {
      const revoked = Boolean(data.own?.leaseId && r.revokedLeases.has(data.own.leaseId));
      const nextOwn = revoked ? null : data.own || null;
      const next = {
        role: data.role,
        own: nextOwn,
        sessionExpiresAt: data.sessionExpiresAt,
        csrf: data.csrf,
      };
      if (r.session?.own?.leaseId && r.session.own.leaseId !== next.own?.leaseId) {
        clearWatch();
      }
      r.session = next;
      setSession(next);
      const rawShares = data.shares || [];
      const sanitizedShares = revoked
        ? rawShares.map(share => (share.role === data.role ? { role: share.role, status: 'not-sharing' } : share))
        : rawShares;
      setShares(expireShares(sanitizedShares, synchronized()));
      if (!next.own && !r.pendingStop) {
        setPermissionState(prev => (prev === 'denied' || prev === 'expired' || prev === 'stopped' ? prev : 'not-sharing'));
      }
    }
  };

  const api = async (path, body, options = {}) => {
    const controller = new AbortController();
    ref.current.controllers.add(controller);
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(PATH + path, {
        method: body ? 'POST' : 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify({ ...body, csrf: ref.current.session?.csrf }) : undefined,
        ...options,
      });
      const data = await response.json();
      if (!response.ok) {
        const e = new Error(MESSAGES[data.error] || 'The private journey is temporarily unavailable.');
        e.code = data.error;
        e.status = response.status;
        throw e;
      }
      return data;
    } finally {
      clearTimeout(timeout);
      ref.current.controllers.delete(controller);
    }
  };

  const forget = () => {
    clearWatch();
    ref.current.session = null;
    if (ref.current.mounted) {
      setSession(null);
      setShares([]);
    }
  };

  const stop = async ({ broadcast = true } = {}) => {
    const r = ref.current;
    const stoppedLeaseId = r.session?.own?.leaseId || null;
    const stoppedRole = r.session?.role || null;
    if (stoppedLeaseId) r.revokedLeases.add(stoppedLeaseId);
    r.stateEpoch++;
    clearWatch();
    r.pendingStop = true;
    for (const controller of r.controllers) controller.abort();
    if (broadcast && stoppedRole) {
      r.channel?.postMessage({ type: 'stop', role: stoppedRole, leaseId: stoppedLeaseId });
    }
    if (r.mounted) {
      setPermissionState('stopped');
      setSession(s => (s ? { ...s, own: null } : null));
      setShares(prev => prev.map(share => (share.role === stoppedRole ? { role: share.role, status: 'not-sharing' } : share)));
    }
    if (!r.session) {
      r.pendingStop = false;
      return;
    }
    try {
      const data = await api('/share/stop', {});
      r.pendingStop = false;
      if (r.session) r.session = { ...r.session, own: null };
      if (data?.role) adopt(data, r.stateEpoch);
      if (broadcast && stoppedRole) {
        r.channel?.postMessage({ type: 'stopped', role: stoppedRole, leaseId: stoppedLeaseId });
      }
    } catch {
      if (r.mounted) {
        setError(
          'Sharing stopped on this phone. Reconnecting will remove the shared point; while offline, the other phone may retain an approximate last-known point for up to 30 minutes.',
        );
      }
    }
  };

  const upload = async (position, generation) => {
    const r = ref.current;
    const current = synchronized();
    if (
      !r.mounted ||
      r.pendingStop ||
      document.visibilityState === 'hidden' ||
      generation !== r.generation ||
      !r.session?.own ||
      r.revokedLeases.has(r.session.own.leaseId) ||
      r.session.own.expiresAt <= current ||
      !navigator.onLine ||
      current - r.lastSent < 20000
    ) {
      return;
    }
    r.lastSent = current;
    const deviceAge = Math.max(0, Date.now() - position.timestamp);
    if (deviceAge > 60000) return;
    const epoch = r.stateEpoch;
    try {
      const data = await api('/share/update', {
        leaseId: r.session.own.leaseId,
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracyMeters: position.coords.accuracy,
        capturedAt: Math.round(current - deviceAge),
      });
      if (generation === r.generation && epoch === r.stateEpoch) adopt(data, epoch);
    } catch (e) {
      if (e.status === 409 || e.status === 401) {
        clearWatch();
        if (e.status === 401) forget();
      }
      if (r.mounted && e.name !== 'AbortError' && e.status !== 429) setError(e.message);
    }
  };

  const beginWatch = async (explicit = false) => {
    const r = ref.current;
    if (
      !r.mounted ||
      r.pendingStop ||
      r.watch !== null ||
      r.acquiring ||
      !r.session?.own ||
      r.revokedLeases.has(r.session.own.leaseId) ||
      r.session.own.expiresAt <= synchronized() ||
      document.visibilityState === 'hidden'
    ) {
      return;
    }
    if (!navigator.geolocation) {
      setPermissionState('unsupported');
      setError('Location sharing is not supported by this browser.');
      await stop();
      return;
    }
    if (!explicit) {
      if (!navigator.permissions) {
        setPermissionState('needs-click');
        return;
      }
      try {
        const permission = await navigator.permissions.query({ name: 'geolocation' });
        if (permission.state !== 'granted') {
          if (permission.state === 'denied') {
            await stop();
            if (r.mounted) setPermissionState('denied');
          } else {
            setPermissionState('needs-click');
          }
          return;
        }
      } catch {
        setPermissionState('needs-click');
        return;
      }
    }
    const startWatch = () => {
      if (
        !r.mounted ||
        r.pendingStop ||
        !r.session?.own ||
        r.revokedLeases.has(r.session.own.leaseId) ||
        document.visibilityState === 'hidden'
      ) {
        r.releaseLock?.();
        r.releaseLock = null;
        return;
      }
      const generation = ++r.generation;
      setPermissionState('waiting');
      r.watch = navigator.geolocation.watchPosition(
        position => {
          if (generation !== r.generation) return;
          setWatching(true);
          setPermissionState('sharing');
          setError('');
          void upload(position, generation);
        },
        e => {
          if (generation !== r.generation) return;
          if (e.code === 1) {
            void stop().then(() => {
              if (r.mounted) setPermissionState('denied');
            });
            setError('Location permission was denied. Nothing further will be collected.');
          } else {
            setPermissionState(e.code === 3 ? 'timeout' : 'unavailable');
            setError(
              'No current location fix. A previously authorized last-known point is labeled as approximate and expires within 30 minutes.',
            );
          }
        },
        { enableHighAccuracy: false, maximumAge: 15000, timeout: 20000 },
      );
      if (navigator.permissions) {
        void navigator.permissions
          .query({ name: 'geolocation' })
          .then(permission => {
            if (!r.mounted) return;
            r.permission = permission;
            permission.onchange = () => {
              if (permission.state === 'denied') {
                void stop().then(() => {
                  if (r.mounted) setPermissionState('denied');
                });
              }
            };
          })
          .catch(() => {});
      }
    };
    if (navigator.locks) {
      r.acquiring = true;
      void navigator.locks.request('doomsday-location-watch', { ifAvailable: true }, async lock => {
        r.acquiring = false;
        if (!lock) {
          if (r.mounted) setPermissionState('another-tab');
          return;
        }
        const held = new Promise(resolve => {
          r.releaseLock = resolve;
        });
        startWatch();
        await held;
      });
    } else {
      startWatch();
    }
  };

  const refresh = async () => {
    const r = ref.current;
    if (document.visibilityState === 'hidden') return;
    if (r.pendingStop) {
      await stop({ broadcast: false });
      if (r.pendingStop) return;
    }
    const epoch = r.stateEpoch;
    try {
      const data = await api('/state');
      if (epoch !== r.stateEpoch) return;
      adopt(data, epoch);
      if (epoch === r.stateEpoch && r.session?.own && !r.revokedLeases.has(r.session.own.leaseId)) {
        await beginWatch();
      }
    } catch (e) {
      if (epoch !== r.stateEpoch) return;
      if (e.status === 401 || e.status === 410) forget();
      if (e.status !== 401 && r.mounted && e.name !== 'AbortError') setError(e.message);
    }
  };

  const retry = async () => {
    try {
      const response = await fetch('/date/api/doomsday-clock/capabilities', {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      const data = response.ok ? await response.json() : null;
      if (!ref.current.mounted) return;
      setCapability(data?.sharingEnabled ? 'ready' : 'unavailable');
      if (data?.sharingEnabled) await refresh();
    } catch {
      if (ref.current.mounted) setCapability('unavailable');
    }
  };

  const signIn = async code => {
    setBusy(true);
    setError('');
    try {
      await api('/session', { code, acceptPrivateView: true });
      ref.current.pendingStop = false;
      ref.current.stateEpoch++;
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      if (ref.current.mounted) setBusy(false);
    }
  };

  const start = async (durationMinutes = DEFAULT_SHARING_MINUTES) => {
    setBusy(true);
    setError('');
    try {
      if (!navigator.geolocation) {
        setPermissionState('unsupported');
        throw new Error('This browser does not support location sharing.');
      }
      if (navigator.permissions) {
        try {
          const permission = await navigator.permissions.query({ name: 'geolocation' });
          if (permission.state === 'denied') {
            setPermissionState('denied');
            setError('Location permission is blocked in your browser settings. Enable it there before sharing.');
            return;
          }
        } catch {
          // Proceed to explicit start and let browser prompt handle permission.
        }
      }
      const data = await api('/share/start', { durationMinutes, consentVersion: 1 });
      const r = ref.current;
      r.pendingStop = false;
      r.lastSent = 0;
      r.stateEpoch++;
      adopt(data, r.stateEpoch);
      r.channel?.postMessage({ type: 'start', role: data.role, leaseId: data.own?.leaseId || null });
      clearWatch();
      await beginWatch(true);
    } catch (e) {
      setError(e.message);
    } finally {
      if (ref.current.mounted) setBusy(false);
    }
  };

  const resume = async () => {
    const r = ref.current;
    if (!r.session?.own || r.revokedLeases.has(r.session.own.leaseId) || r.session.own.expiresAt <= synchronized()) return;
    setError('');
    clearWatch();
    await beginWatch(true);
  };

  const logout = async () => {
    setBusy(true);
    try {
      const role = ref.current.session?.role;
      ref.current.stateEpoch++;
      await stop({ broadcast: false });
      await api('/logout', {});
      ref.current.pendingStop = false;
      ref.current.channel?.postMessage({ type: 'logout', role });
      forget();
    } catch (e) {
      setError(e.message);
    } finally {
      if (ref.current.mounted) setBusy(false);
    }
  };

  const checkIn = async status => {
    const epoch = ref.current.stateEpoch;
    try {
      const data = await api('/check-in', { status });
      adopt(data, epoch);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    const r = ref.current;
    r.mounted = true;
    try {
      r.channel = new BroadcastChannel('doomsday-journey');
      r.channel.onmessage = event => {
        const msg = event.data;
        if (!msg || !r.session || msg.role !== r.session.role) return;
        if (msg.type === 'stop') {
          if (msg.leaseId) r.revokedLeases.add(msg.leaseId);
          r.stateEpoch++;
          clearWatch();
          for (const c of r.controllers) c.abort();
          r.session = { ...r.session, own: null };
          setSession(s => (s ? { ...s, own: null } : null));
          setShares(prev => prev.map(share => (share.role === r.session?.role ? { role: share.role, status: 'not-sharing' } : share)));
          setPermissionState('stopped');
        } else if (msg.type === 'stopped') {
          if (msg.leaseId) r.revokedLeases.add(msg.leaseId);
          void refresh();
        } else if (msg.type === 'logout') {
          r.stateEpoch++;
          forget();
          setPermissionState('not-sharing');
        } else if (msg.type === 'start') {
          if (!msg.leaseId || !r.revokedLeases.has(msg.leaseId)) {
            void refresh();
          }
        }
      };
    } catch {
      // BroadcastChannel is unavailable in some restricted webviews.
    }

    let errors = 0;
    const poll = async () => {
      if (document.visibilityState === 'hidden' || !navigator.onLine) return;
      try {
        await refresh();
        errors = 0;
      } catch {
        errors = Math.min(4, errors + 1);
      }
    };

    let ticks = 0;
    const interval = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const current = synchronized();
      setNow(current);
      setShares(s => expireShares(s, current));
      if (r.session?.sessionExpiresAt <= current) {
        forget();
        setPermissionState('expired');
      } else if (r.session?.own?.expiresAt <= current) {
        void stop();
        setPermissionState('expired');
      }
      if (++ticks % (15 * 2 ** errors) === 0 && r.session) void poll();
    }, 1000);

    const visibility = () => {
      if (document.visibilityState === 'hidden') {
        clearWatch();
        for (const c of r.controllers) c.abort();
        setShares([]);
      } else {
        void refresh();
      }
    };

    const online = () => {
      setError('');
      void retry();
    };

    const offline = () => {
      setError(
        'No connection. Freshness labels continue to expire locally; sharing resumes only within your active consent window.',
      );
    };

    const pagehide = () => {
      // Pause local collection without revoking the server lease so automatic resume works on return.
      clearWatch();
      setShares([]);
    };

    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    window.addEventListener('pagehide', pagehide);
    window.addEventListener('pageshow', online);
    void retry();

    return () => {
      r.mounted = false;
      clearWatch();
      for (const c of r.controllers) c.abort();
      r.channel?.close();
      if (r.permission) r.permission.onchange = null;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
      window.removeEventListener('pagehide', pagehide);
      window.removeEventListener('pageshow', online);
      r.session = null;
    };
  }, []);

  return {
    capability,
    session,
    shares,
    error,
    busy,
    watching,
    permissionState,
    now,
    signIn,
    start,
    stop,
    resume,
    logout,
    checkIn,
    retry,
  };
}
