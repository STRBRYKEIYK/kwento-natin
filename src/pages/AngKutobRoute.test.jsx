import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AngKutobRoute from './AngKutobRoute.jsx';
vi.mock('./AngKutobPage.jsx', () => ({ default: ({ content, error, loading, lockFailed, onUnlock, onLock }) => <div><p>{content?.title || 'Locked fixture'}</p><p role="alert">{error}</p><button onClick={() => onUnlock('test-only-code-12345')}>Unlock fixture</button><button onClick={onLock}>Lock fixture</button>{loading && <span>Loading fixture</span>}{lockFailed && <span>Retry lock fixture</span>}</div> }));
const response = (status, value, expires) => ({ status, ok: status >= 200 && status < 300, json: async () => value, headers: new Headers(expires ? { 'X-Keepsake-Expires': String(expires) } : {}) });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
describe('private runtime route', () => {
  it('shows a useful error when the server accepts a code but the browser does not retain its session', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(200)).mockResolvedValueOnce(response(401));
    vi.stubGlobal('fetch', fetch);
    render(<AngKutobRoute />);
    await waitFor(() => expect(screen.queryByText('Loading fixture')).not.toBeInTheDocument());
    fireEvent.click(screen.getByText('Unlock fixture'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Hindi nakumpirma ang session'));
    expect(screen.getByText('Locked fixture')).toBeInTheDocument();
  });
  it('hides private content immediately and offers retry if server logout fails', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(response(200, { title: 'Private fixture' })).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(response(200));
    vi.stubGlobal('fetch', fetch); render(<AngKutobRoute />);
    await screen.findByText('Private fixture');
    fireEvent.click(screen.getByText('Lock fixture'));
    expect(screen.queryByText('Private fixture')).not.toBeInTheDocument();
    await screen.findByText('Retry lock fixture');
    fireEvent.click(screen.getByText('Lock fixture'));
    await waitFor(() => expect(screen.queryByText('Retry lock fixture')).not.toBeInTheDocument());
    expect(fetch.mock.calls[2][1].method).toBe('POST');
  });
  it('clears the rendered story when its server session expires', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(200, { title: 'Private fixture' }, Date.now() + 5000)));
    render(<AngKutobRoute />);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByText('Private fixture')).toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(5001); });
    expect(screen.queryByText('Private fixture')).not.toBeInTheDocument();
    expect(screen.getByText('Locked fixture')).toBeInTheDocument();
  });
  it('aborts pending work on unmount and ignores responses that arrive after a lock', async () => {
    let release;
    const fetch=vi.fn().mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(200)).mockImplementationOnce(()=>new Promise(resolve=>{release=resolve;})).mockResolvedValueOnce(response(200));
    vi.stubGlobal('fetch',fetch); const page=render(<AngKutobRoute />);
    await waitFor(()=>expect(screen.queryByText('Loading fixture')).not.toBeInTheDocument());
    fireEvent.click(screen.getByText('Unlock fixture'));
    await waitFor(()=>expect(fetch).toHaveBeenCalledTimes(3));
    const pending=fetch.mock.calls[2][1].signal;
    fireEvent.click(screen.getByText('Lock fixture'));
    expect(pending.aborted).toBe(true);
    await act(async()=>{release(response(200,{title:'Private fixture'}));});
    expect(screen.queryByText('Private fixture')).not.toBeInTheDocument();
    const finalSignal=fetch.mock.calls[3][1].signal;
    page.unmount(); expect(finalSignal.aborted).toBe(true);
  });
});
