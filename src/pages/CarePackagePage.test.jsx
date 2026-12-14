import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CarePackagePage from './CarePackagePage.jsx';

function renderCarePackage() {
  return render(
    <MemoryRouter initialEntries={['/care-package']}>
      <CarePackagePage />
    </MemoryRouter>
  );
}

describe('CarePackagePage', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          ok: true,
          id: 'mystery-09',
          title: 'Special Delivery No. ???',
          targetAt: null,
          state: 'UNSCHEDULED',
          publicMessage: 'Our next comeback is being prepared.',
          serverNow: '2026-12-14T14:00:00.000Z',
          canManage: false,
          hasOwnerConfig: false,
        }),
      }))
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('opens from the sealed arrival parcel into all 8 chronological chapters, interlude, and bonus memories', async () => {
    renderCarePackage();

    const openBtn = screen.getByRole('button', { name: /Buksan ang archive/i });
    vi.useFakeTimers();
    fireEvent.click(openBtn);
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    vi.useRealTimers();

    expect(screen.getByText('Our Little Memories')).toBeInTheDocument();
    expect(screen.getByText('0 / 8 parcels opened')).toBeInTheDocument();

    // Verify all 8 chapters in chronological order
    const expectedTitles = [
      'The First Care Package',
      'Mini Care Package',
      'Cooking Together From Afar',
      'Alagang Chicooo',
      'A Little Package for Your Well-Being',
      'Different Tables, Same Dinner',
      'Avocado Comfort Package',
      'Operation Care Package',
    ];
    for (const title of expectedTitles) {
      expect(screen.getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
    }

    // Interlude and bonus Avocadoria link
    expect(screen.getByText('QUIET INTERLUDE · NOT A NEW DELIVERY')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Visit Avocadoria Keepsake/i })).toHaveAttribute('href', '/avocadoria');

    // Open Chapter 05 (no supplied photos -> honest placeholder)
    fireEvent.click(screen.getByRole('button', { name: /Open parcel 05/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('A little memory still to be added')).toBeInTheDocument();

    // Navigate back to Chapter 04 (Namesake) and Chapter 03 (Cooking Together)
    fireEvent.click(screen.getByRole('button', { name: /Previous Parcel/i }));
    expect(screen.getByText('“ALAGANG CHICOOOO”')).toBeInTheDocument();

    // Open lightbox on Chapter 04 photo and close via Escape
    fireEvent.click(screen.getByRole('button', { name: /View full size photo/i }));
    expect(screen.getByRole('dialog', { name: 'Full size photograph' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Full size photograph' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Previous Parcel/i }));
    expect(screen.getByText('STAGE 01 · NOV 5 DELIVERY')).toBeInTheDocument();

    // Close parcel modal via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Chico's Dispatch is completely hidden for non-owner visitors
    expect(screen.queryByRole('button', { name: /Chico’s Dispatch/i })).not.toBeInTheDocument();
  });

  it('keeps mystery package sealed when counting down or awaiting Chico, and reveals only when RELEASED', async () => {
    const scenarios = [
      {
        state: 'COUNTING_DOWN',
        targetAt: '2026-12-20T23:11:00+08:00',
        serverNow: '2026-12-19T23:11:00+08:00',
        expectedText: /Hindi pa pooo!/i,
      },
      {
        state: 'AWAITING_CHICO',
        targetAt: '2026-12-20T23:11:00+08:00',
        serverNow: '2026-12-20T23:15:00+08:00',
        expectedText: /Sabay natin itong bubuksan kapag ready na tayo/i,
      },
    ];

    for (const s of scenarios) {
      globalThis.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          id: 'mystery-09',
          title: 'Special Delivery No. ???',
          targetAt: s.targetAt,
          state: s.state,
          publicMessage: 'Come back here with Chicooo when it’s time.',
          serverNow: s.serverNow,
          hasOwnerConfig: true,
        }),
      });

      const { unmount } = renderCarePackage();
      vi.useFakeTimers();
      fireEvent.click(screen.getByRole('button', { name: /Buksan ang archive/i }));
      await act(async () => {
        vi.advanceTimersByTime(350);
      });
      vi.useRealTimers();

      await waitFor(() => {
        expect(screen.getByText(/Comeback appointment/i)).toBeInTheDocument();
      });

      const mysteryBtn = screen.getByRole('button', { name: /Special delivery for my Chicaaa/i });
      fireEvent.click(mysteryBtn);
      expect(screen.getByRole('status')).toHaveTextContent(s.expectedText);
      unmount();
    }

    // Authorized RELEASED state
    globalThis.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        id: 'mystery-09',
        title: 'Special Delivery No. 09',
        targetAt: '2026-12-20T23:11:00+08:00',
        state: 'RELEASED',
        publicMessage: 'Come back here with Chicooo when it’s time.',
        serverNow: '2026-12-20T23:15:00+08:00',
        hasOwnerConfig: true,
        reveal: {
          title: 'Welcome Home Care Box',
          message: 'Sabay natin itong binuksan, Asawaaaa!',
          trackingLinks: [
            { label: '', url: 'https://app.grab.com/s/carebox1111' },
            { label: 'Lalamove – Extra Soup', url: 'https://share.lalamove.com/?id=soup22' },
          ],
          contents: ['Handwritten letter', 'Warm matcha & cookies'],
          photos: [],
        },
      }),
    });

    renderCarePackage();
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /Buksan ang archive/i }));
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Buksan kasama si Chicooo/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Buksan kasama si Chicooo/i }));
    expect(screen.getByText('Welcome Home Care Box')).toBeInTheDocument();
    expect(screen.getByText('Sabay natin itong binuksan, Asawaaaa!')).toBeInTheDocument();
    expect(screen.getByText('Inside This Delivery')).toBeInTheDocument();
    const grabLink = screen.getByRole('link', { name: /Track on Grab/i });
    expect(grabLink).toHaveAttribute('href', 'https://app.grab.com/s/carebox1111');
    expect(grabLink).toHaveAttribute('target', '_blank');
    expect(grabLink).toHaveAttribute('rel', 'noopener noreferrer');
    const lalamoveLink = screen.getByRole('link', { name: /Lalamove – Extra Soup/i });
    expect(lalamoveLink).toHaveAttribute('href', 'https://share.lalamove.com/?id=soup22');
    expect(screen.getByText('Handwritten letter')).toBeInTheDocument();
  });

  it('never embeds unreleased mystery payload or owner credentials in static frontend source', () => {
    const chaptersSource = readFileSync(resolve(process.cwd(), 'src/care-package/content/chapters.js'), 'utf8');
    expect(chaptersSource).not.toContain('codeHash');
    expect(chaptersSource).not.toContain('CARE_PACKAGE_PASSPHRASE');
  });

  it('shows Chico’s Dispatch only when authorized via IP/device or ?dispatch= enrollment link', async () => {
    // 1. Authorized IP / device with pre-existing schedule and ownerDraft
    globalThis.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        id: 'mystery-09',
        title: 'Special Delivery No. ???',
        targetAt: '2026-12-25T23:11:00+08:00',
        state: 'COUNTING_DOWN',
        publicMessage: 'Come back here with Chicooo when it’s time.',
        serverNow: '2026-12-14T14:00:00.000Z',
        canManage: true,
        ipAuthorized: true,
        deviceAuthorized: false,
        hasOwnerConfig: true,
        ownerDraft: {
          title: 'Saved Heading',
          message: 'Saved love note',
          contents: ['Pocari Sweat', 'Apples'],
          trackingLinks: [
            { label: 'Grab – Watsons', url: 'https://app.grab.com/s/saved1' },
            { label: 'Lalamove', url: 'https://share.lalamove.com/?id=saved2' },
          ],
        },
      }),
    });

    const first = renderCarePackage();
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /Buksan ang archive/i }));
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Chico’s Dispatch/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Chico’s Dispatch/i }));
    expect(screen.getByLabelText(/Comeback date & time/i)).toHaveValue('2026-12-25T23:11');
    expect(screen.getByLabelText(/Reveal heading/i)).toHaveValue('Saved Heading');
    expect(screen.getByLabelText(/Reveal message for Chica/i)).toHaveValue('Saved love note');
    expect(screen.getByLabelText(/What’s inside \/ bullet points/i)).toHaveValue('Pocari Sweat\nApples');
    expect(screen.getByLabelText('Delivery tracking link 1')).toHaveValue('https://app.grab.com/s/saved1');
    expect(screen.getByLabelText('Delivery tracking link 2')).toHaveValue('https://share.lalamove.com/?id=saved2');
    expect(screen.getByRole('button', { name: /Clear Schedule/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reload Saved Details/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Copy Countdown Link/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /\+ Add another tracking link/i }));
    expect(screen.getByLabelText('Delivery tracking link 3')).toBeInTheDocument();
    first.unmount();

    // 2. One-time ?dispatch= enrollment token strips query string and unlocks dispatch panel
    const origUrl = window.location.href;
    window.history.replaceState({}, '', '/care-package/?dispatch=sample-one-time-token-123');
    globalThis.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        id: 'mystery-09',
        title: 'Special Delivery No. ???',
        targetAt: null,
        state: 'UNSCHEDULED',
        publicMessage: 'Our next comeback is being prepared.',
        serverNow: '2026-12-14T14:00:00.000Z',
        canManage: true,
        deviceAuthorized: true,
        ipAuthorized: false,
        hasOwnerConfig: true,
      }),
    });

    renderCarePackage();

    await waitFor(() => {
      expect(window.location.search).toBe('');
      expect(screen.getByText(/This device is now authorized for Chico’s Dispatch/i)).toBeInTheDocument();
    });
    window.history.replaceState({}, '', origUrl);
  });

  it('auto-opens and scrolls straight to the countdown clock when opened via #countdown', async () => {
    const origUrl = window.location.href;
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    window.history.replaceState({}, '', '/care-package/#countdown');

    renderCarePackage();

    // Opens directly into archive without clicking the arrival box
    expect(screen.queryByRole('button', { name: /Buksan ang archive/i })).not.toBeInTheDocument();
    const section = document.getElementById('countdown');
    expect(section).toBeInTheDocument();

    await waitFor(() => {
      expect(scrollSpy).toHaveBeenCalled();
    });

    window.history.replaceState({}, '', origUrl);
  });
});
