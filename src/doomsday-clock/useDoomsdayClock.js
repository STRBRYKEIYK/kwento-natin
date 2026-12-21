import { useEffect, useState } from 'react';
import { clockState, synchronizedNow } from './time.js';

export function useDoomsdayClock() {
  const [value, setValue] = useState(() => ({ ...clockState(Date.now()), timeSource: 'device' }));
  useEffect(() => {
    let disposed = false;
    let anchor = null;
    let activeRequest;
    const refresh = () => {
      if (!disposed) setValue({ ...clockState(synchronizedNow(anchor, Date.now(), performance.now())), timeSource: anchor ? 'server' : 'device' });
    };
    const sync = async () => {
      activeRequest?.abort();
      const controller = new AbortController();
      activeRequest = controller;
      const timeout = setTimeout(() => controller.abort(), 5000);
      const started = performance.now();
      try {
        const response = await fetch('/date/api/doomsday-clock/time', { cache: 'no-store', signal: controller.signal });
        const result = response.ok ? await response.json() : null;
        const ended = performance.now();
        if (!disposed && !controller.signal.aborted && Number.isFinite(result?.now) && ended - started < 5000) {
          anchor = { serverNow: result.now + (ended - started) / 2, monotonic: ended };
        }
      } catch { /* Local clock remains usable when the time service is unavailable. */ }
      finally { clearTimeout(timeout); refresh(); }
    };
    const resume = () => { if (document.visibilityState !== 'hidden') { refresh(); void sync(); } };
    const offline = () => { activeRequest?.abort(); refresh(); };
    const ticker = setInterval(() => { if (document.visibilityState !== 'hidden') refresh(); }, 1000);
    const calibration = setInterval(() => { if (document.visibilityState !== 'hidden' && navigator.onLine) void sync(); }, 300000);
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('online', resume);
    window.addEventListener('offline', offline);
    window.addEventListener('pageshow', resume);
    void sync();
    return () => {
      disposed = true; activeRequest?.abort(); clearInterval(ticker); clearInterval(calibration);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', resume); window.removeEventListener('offline', offline); window.removeEventListener('pageshow', resume);
    };
  }, []);
  return value;
}
