import { describe, expect, it, vi } from 'vitest';
import { DATE_KEY, OUTBOX_KEY, enqueueDate, pendingDateCount, readLocalDates, syncDates } from '../../functions/src/shared/date-sync.js';
import { sanitizePlan } from '../../functions/src/validation.js';

function storage() { const values = new Map(); return { getItem: k => values.get(k) || null, setItem: (k,v) => values.set(k,v) }; }
const plan = (extra = {}) => ({ id: 'date-one', date: '2026-12-06', place: 'Cafe', time: '1:00 PM', status: 'proposed', by: 'chico', savedAt: 100, ...extra });
const response = value => ({ ok: true, json: async () => value });
function server(initial = []) {
  let dates = initial;
  const fetcher = vi.fn(async (_url, options) => {
    if (options.method === 'POST') { const entry = sanitizePlan(JSON.parse(options.body), 200); dates = dates.filter(x => x.id !== entry.id).concat(entry); return response({ ok: true }); }
    return response({ ok: true, enabled: true, dates });
  });
  return fetcher;
}

describe('durable date synchronization', () => {
  it('keeps an offline cancellation across reload and sends it on reconnect without notifications', async () => {
    const local = storage(); enqueueDate(plan({ status: 'cancelled' }), local);
    const offline = await syncDates({ storage: local, fetcher: vi.fn().mockRejectedValue(new Error('offline')) });
    expect(offline.state).toBe('offline'); expect(offline.pending).toBe(1);
    expect(readLocalDates(local)[0].status).toBe('cancelled');
    const fetcher = server([plan({ savedAt: 90 })]);
    const online = await syncDates({ storage: local, fetcher });
    expect(online.state).toBe('synced'); expect(online.pending).toBe(0);
    expect(online.remote[0].status).toBe('cancelled');
    expect(fetcher.mock.calls.every(([url]) => url === '/date/api/dates')).toBe(true);
  });
  it('does not acknowledge HTTP errors or revive a newer remote cancellation', async () => {
    const local = storage(); enqueueDate(plan(), local);
    const fetcher = vi.fn(async (_url, o) => o.method === 'POST' ? { ok: false } : response({ ok:true, enabled:true, dates:[] }));
    const failed = await syncDates({ storage: local, fetcher });
    expect(failed.state).toBe('offline'); expect(pendingDateCount(local)).toBe(1);
    const resolved = await syncDates({ storage: local, fetcher: server([plan({ status:'cancelled', savedAt:300 })]) });
    expect(resolved.pending).toBe(0); expect(resolved.all[0].status).toBe('cancelled');
  });
  it('preserves a newer local edit while the old revision is in flight', async () => {
    const local = storage(); enqueueDate(plan({ note:'first', place:' Cafe ' }), local);
    let release, posted;
    const fetcher = vi.fn(async (_url, options) => {
      if (options.method === 'POST') { posted = JSON.parse(options.body); await new Promise(resolve => { release = resolve; }); return response({ ok:true }); }
      return response({ ok:true, enabled:true, dates: posted ? [sanitizePlan(posted,400)] : [] });
    });
    const syncing = syncDates({ storage:local, fetcher });
    await vi.waitFor(() => expect(release).toBeTypeOf('function'));
    enqueueDate(plan({ note:'new draft', savedAt:300 }), local); release();
    const result = await syncing;
    expect(result.state).toBe('pending'); expect(result.pending).toBe(1);
    expect(readLocalDates(local)[0].note).toBe('new draft');
    expect(result.all[0].note).toBe('new draft');
    const retried = vi.fn(async (_url, options) => options.method === 'POST' ? response({ok:true}) : response({ok:true,enabled:true,dates:[{...posted,savedAt:400}]}));
    await syncDates({storage:local,fetcher:retried});
    expect(JSON.parse(retried.mock.calls.find(([,o]) => o.method === 'POST')[1].body).note).toBe('new draft');
  });
  it('serializes simultaneous refreshes and recovers missing legacy saves', async () => {
    const local = storage(); local.setItem(DATE_KEY, JSON.stringify([plan()]));
    const fetcher = server();
    const a = syncDates({ storage:local, fetcher }); const b = syncDates({ storage:local, fetcher });
    expect(a).toBe(b);
    await a;
    expect(fetcher.mock.calls.filter(([,o]) => o.method === 'POST')).toHaveLength(1);
    expect(pendingDateCount(local)).toBe(0);
  });
  it('never drops unsent plans when a batch limit is reached', async () => {
    const local = storage();
    for (let i=0;i<23;i++) enqueueDate(plan({ id:`plan-${i}`, place:`Cafe ${i}` }),local);
    const result = await syncDates({ storage:local, fetcher:server() });
    expect(result.pending).toBe(3);
    expect(JSON.parse(local.getItem(OUTBOX_KEY))).toHaveLength(3);
  });

  it('still sends a save when browser storage is blocked and identifies nondurable offline changes', async () => {
    const local = {getItem(){throw new Error('blocked');},setItem(){throw new Error('blocked');}};
    expect(enqueueDate(plan(),local)).toBe(false);
    const offline = await syncDates({storage:local,fetcher:vi.fn().mockRejectedValue(new Error('offline'))});
    expect(offline.pending).toBe(1); expect(offline.durable).toBe(false);
    const fetcher = server(); await syncDates({storage:local,fetcher});
    expect(fetcher.mock.calls.some(([,o]) => o.method === 'POST')).toBe(true);
    expect(pendingDateCount(local)).toBe(0);
  });

  it('syncs missed and moved statuses along with real map coordinates and addresses', async () => {
    const local = storage();
    enqueueDate(plan({ status: 'moved', statusNote: 'Umuulan', movedTo: '2026-12-12', movedToTime: '2:00 PM', lat: 14.56889, lng: 120.98541, address: '1560 A. Mabini St, Malate, Manila' }), local);
    const fetcher = server();
    const res = await syncDates({ storage: local, fetcher });
    expect(res.state).toBe('synced');
    expect(res.remote[0].status).toBe('moved');
    expect(res.remote[0].statusNote).toBe('Umuulan');
    expect(res.remote[0].movedTo).toBe('2026-12-12');
    expect(res.remote[0].lat).toBe(14.56889);
    expect(res.remote[0].address).toBe('1560 A. Mabini St, Malate, Manila');
  });
});
