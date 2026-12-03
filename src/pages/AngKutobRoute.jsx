import { useCallback, useEffect, useRef, useState } from 'react';
import AngKutobPage from './AngKutobPage.jsx';

const API = '/date/api/keepsake/angkutob';
export default function AngKutobRoute() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lockFailed, setLockFailed] = useState(false);
  const [expiresAt, setExpiresAt] = useState(0);
  const generation = useRef(0);
  const operation = useRef(null);
  const load = useCallback(async (id, signal, requireSession = false) => {
    const response = await fetch(API, { credentials: 'same-origin', cache: 'no-store', signal });
    if (generation.current !== id) return;
    if (response.status === 401) { setContent(null); if (requireSession) setError('Hindi nakumpirma ang session. Payagan ang cookies at subukan muli.'); return; }
    if (!response.ok) throw new Error('unavailable');
    const value = await response.json();
    if (generation.current === id) { setContent(value); setExpiresAt(Number(response.headers.get('X-Keepsake-Expires')) || 0); }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    operation.current = controller;
    const id = ++generation.current;
    load(id, controller.signal).catch(e => { if (e.name !== 'AbortError' && generation.current === id) setError('Hindi muna mabuksan. Subukan ulit mamaya.'); }).finally(() => { if (generation.current === id) setLoading(false); });
    const oldTitle = document.title;
    document.title = '11:11 · Para sa atin';
    return () => { controller.abort(); operation.current?.abort(); generation.current++; document.title = oldTitle; };
  }, [load]);

  useEffect(() => {
    if (!content || !expiresAt) return;
    const expire = () => { generation.current++; setContent(null); setLoading(false); setError('Naitabi muna ang pahina. Ilagay ulit ang private code para buksan.'); };
    const timeout = setTimeout(expire, Math.max(0, expiresAt - Date.now()));
    return () => clearTimeout(timeout);
  }, [content, expiresAt]);

  const unlock = async code => {
    operation.current?.abort();
    const controller = new AbortController();
    operation.current = controller;
    const id = ++generation.current;
    setLoading(true); setError(''); setLockFailed(false);
    try {
      const response = await fetch(`${API}/session`, { method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      if (generation.current !== id) return;
      if (!response.ok) { setError(response.status === 429 ? 'Maraming pagsubok. Maghintay ng 15 minuto bago ulit.' : response.status === 401 ? 'Hindi tugma ang private code. Subukan muli.' : 'Hindi muna mabuksan. Subukan ulit mamaya.'); return; }
      await load(id, controller.signal, true);
    } catch { if (generation.current === id) setError('Hindi muna mabuksan. Tingnan ang koneksyon at subukan ulit.'); }
    finally { if (generation.current === id) setLoading(false); }
  };
  const lock = async () => {
    operation.current?.abort();
    const controller = new AbortController();
    operation.current = controller;
    const id = ++generation.current;
    setContent(null); setLoading(true); setError(''); setLockFailed(false);
    try {
      const response = await fetch(`${API}/lock`, { method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error('lock');
    } catch { if (generation.current === id) { setLockFailed(true); setError('Naitabi ang pahina, pero hindi pa nakumpirma ang pag-lock. Subukan muli bago isara.'); } }
    finally { if (generation.current === id) setLoading(false); }
  };
  return <AngKutobPage content={content} loading={loading} error={error} lockFailed={lockFailed} onUnlock={unlock} onLock={lock} />;
}
