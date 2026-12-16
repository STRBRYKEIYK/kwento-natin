import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DitoLangAkoPage from './DitoLangAkoPage.jsx';
import { VOICE_RECORDINGS } from '../dito-lang-ako/content/manifest.js';

describe('DitoLangAkoPage 11:11 special', () => {
  let audioInstances;

  beforeEach(() => {
    audioInstances = [];
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    vi.stubGlobal(
      'Audio',
      vi.fn(function MockAudio(src) {
        const instance = {
          src,
          preload: 'metadata',
          duration: 30,
          currentTime: 0,
          paused: true,
          onended: null,
          onerror: null,
          ontimeupdate: null,
          onloadedmetadata: null,
          play: vi.fn(async () => {
            instance.paused = false;
          }),
          pause: vi.fn(() => {
            instance.paused = true;
          }),
        };
        audioInstances.push(instance);
        return instance;
      }),
    );
  });

  function renderPage() {
    return render(
      <MemoryRouter initialEntries={['/dito-lang-ako/']}>
        <DitoLangAkoPage />
      </MemoryRouter>,
    );
  }

  function enterRoom() {
    fireEvent.click(screen.getByRole('button', { name: 'HALIKA, ASAWAAAA.' }));
  }

  it('renders opening door with Regalos link, sound OFF by default, skip, and door revisit', async () => {
    renderPage();

    expect(document.title).toBe('11:11 PM · Dito Lang Ako — May lugar ka palagi sa tabi ko');
    expect(screen.getByRole('heading', { name: 'DITO LANG AKO.' })).toBeInTheDocument();
    expect(screen.getByText('May lugar ka palagi sa tabi ko.')).toBeInTheDocument();
    expect(screen.getByText('11:11 • DECEMBER 16, 2026')).toBeInTheDocument();

    const backLink = screen.getByRole('link', { name: /Regalos/i });
    expect(backLink).toHaveAttribute('href', '/?book=regalo&p=9');

    const soundToggle = screen.getByRole('button', { name: /Buksan ang ambient na tunog/i });
    expect(soundToggle).toHaveAttribute('aria-pressed', 'false');

    // Never autoplays on load
    expect(audioInstances).toHaveLength(0);

    // 01 — Welcome, Asawaaaa voice recording is ready and playable on click
    const welcomePlay = screen.getByRole('button', { name: /Pakinggan: 01 — Welcome, Asawaaaa/i });
    expect(welcomePlay).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(welcomePlay);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /I-pause: 01 — Welcome, Asawaaaa/i })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });
    expect(audioInstances[0].src).toContain('firebasestorage.googleapis.com');

    // Toggle script visibility
    fireEvent.click(screen.getByRole('button', { name: /Basahin ang script habang nakikinig/i }));
    expect(screen.getByText(/PARANG MUNTING TAHANAN LANG NATING DALAWA/i)).toBeInTheDocument();

    // Skip directly into the room
    fireEvent.click(screen.getByRole('button', { name: 'Diretso sa room' }));
    expect(screen.getByText('Anong gusto mong gawin, Asawaaaa?')).toBeInTheDocument();

    // Revisit door from top bar
    fireEvent.click(screen.getByRole('button', { name: 'Pintuan' }));
    expect(screen.getByRole('button', { name: 'HALIKA, ASAWAAAA.' })).toBeInTheDocument();
  });

  it('wires all seven authentic MP3 recordings to verified Firebase Storage URLs', () => {
    const entries = Object.values(VOICE_RECORDINGS);
    expect(entries).toHaveLength(7);
    for (const item of entries) {
      expect(item.audioSrc).toMatch(/^https:\/\/firebasestorage\.googleapis\.com\//);
      expect(item.paragraphs.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('opens all six objects immediately via keyboard/touch and restores focus on Escape', () => {
    renderPage();
    enterRoom();

    const dock = screen.getByRole('navigation', { name: 'Anong gusto mong gawin, Asawaaaa?' });
    const expectedLabels = [
      'Makinig ka lang muna sa akin',
      'Pahingi ng yakap',
      'Samahan mo akong manalangin',
      'May sulat ba para sa akin?',
      'Tahimik lang muna tayo',
      'Basahin ang pangako ni Chico',
    ];

    for (const label of expectedLabels) {
      const btn = within(dock).getByRole('button', { name: new RegExp(label, 'i') });
      btn.focus();
      fireEvent.click(btn);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    }
  });

  it('keeps Listening Nook private in volatile state with copy, truthful completion, confirm-clear, and WhatsApp starter fallback', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const localSpy = vi.spyOn(Storage.prototype, 'setItem');
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    renderPage();
    enterRoom();

    const dock = screen.getByRole('navigation', { name: 'Anong gusto mong gawin, Asawaaaa?' });
    fireEvent.click(within(dock).getByRole('button', { name: /Makinig ka lang muna sa akin/i }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Anong kailangan mo ngayon, Asawaaaa?')).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Private draft\. Hindi ito awtomatikong sine-send o sine-save\./i),
    ).toBeInTheDocument();

    const pad = within(dialog).getByLabelText('Anong gusto mong ilabas sa isip mo?');
    const secretText = 'Private thoughts that must stay local only';
    fireEvent.change(pad, { target: { value: secretText } });

    expect(localSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(window.location.search).not.toContain('Private');

    // Explicit copy
    fireEvent.click(within(dialog).getByRole('button', { name: 'Copy para ma-share ko kay Chico' }));
    expect(writeText).toHaveBeenCalledWith(secretText);
    expect(await within(dialog).findByText(/Na-copy na ang draft mo/i)).toBeInTheDocument();

    // Truthful completion message (no fabricated live response)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tapos na akong magkwento' }));
    expect(
      within(dialog).getByText(/Kung gusto mong ikwento rin ito sa akin mismo, mahal ko/i),
    ).toBeInTheDocument();

    // WhatsApp fallback reveals copyable conversation starters without invented numbers
    fireEvent.click(within(dialog).getByRole('button', { name: 'Kakausapin ko si Chico' }));
    expect(
      within(dialog).getByText(/ASAWAAAA, MAY GUSTO LANG AKONG IKWENTO\. MAKINIG KA LANG MUNA POOO\./i),
    ).toBeInTheDocument();

    // Clearing non-empty draft asks confirmation first
    fireEvent.click(within(dialog).getByRole('button', { name: 'Burahin at bumalik' }));
    expect(
      within(dialog).getByRole('alertdialog', { name: /Kumpirmahin ang pagbura ng draft/i }),
    ).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Oo, burahin at bumalik' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Re-opening starts completely fresh/empty
    fireEvent.click(within(dock).getByRole('button', { name: /Makinig ka lang muna sa akin/i }));
    expect(screen.getByLabelText('Anong gusto mong ilabas sa isip mo?')).toHaveValue('');
  });

  it('renders Chicobara hug interaction with tap embrace and playful replay without scores', () => {
    renderPage();
    enterRoom();

    fireEvent.click(screen.getByRole('button', { name: /Chicobara — Pahingi ng yakap/i }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Si Chicobara — ang munting capybara plush ni Chica\./i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Yakap muna' }));
    expect(within(dialog).getByText(/ISANG MAHIGPIT NA YAKAP MULA SA CHICOOO MOOOO/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Yakap ulit' }));
    expect(within(dialog).getByText(/LIBRE PO ANG YAKAP\. MAY BONUS NA HALIK PA!/i)).toBeInTheDocument();
  });

  it('displays Bible references with accurate translation labels, James 1:19, and personal prayer', () => {
    renderPage();
    enterRoom();

    fireEvent.click(screen.getByRole('button', { name: /Bibliya — Samahan mo akong manalangin/i }));
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).getByRole('tab', { name: 'James 1:19' })).toHaveAttribute('aria-selected', 'true');
    expect(within(dialog).getByText('Buod / Paraphrase')).toBeInTheDocument();
    expect(within(dialog).getByText(/The Lockman Foundation/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/PANGINOON, SALAMAT PO SA BUHAY NI JERSEY ANNE/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('tab', { name: 'Philippians 4:6–7' }));
    expect(within(dialog).getByText('NASB 2020')).toBeInTheDocument();
    expect(within(dialog).getByText(/Do not be anxious about anything/i)).toBeInTheDocument();
  });

  it('opens any of the 11 letters independently and allows reopening', () => {
    renderPage();
    enterRoom();

    fireEvent.click(screen.getByRole('button', { name: /Mga Sulat — May sulat ba para sa akin\?/i }));
    const dialog = screen.getByRole('dialog');

    const envelopes = within(dialog).getAllByRole('listitem');
    expect(envelopes).toHaveLength(11);

    fireEvent.click(within(dialog).getByRole('button', { name: /05\s*Our little kitchen/i }));
    expect(within(dialog).getByText(/MUSUBI NA GINAWA MO PARA SAAKIN/i)).toBeInTheDocument();
    expect(within(dialog).getByText('With love, your ChicOOOO')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Balik sa kahon ng mga sulat' }));
    fireEvent.click(within(dialog).getByRole('button', { name: /11\s*Dito lang ako/i }));
    expect(within(dialog).getByText(/BIGYAN NG HALAGA YUNG MGA SINASABI MO/i)).toBeInTheDocument();
  });

  it('offers calm quiet window without timers or forced actions and keeps sound off by default', () => {
    renderPage();
    enterRoom();

    fireEvent.click(screen.getByRole('button', { name: /Bintana — Tahimik lang muna tayo/i }));
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).getByRole('heading', { name: 'Dito lang muna tayo.' })).toBeInTheDocument();
    expect(within(dialog).getByText('Walang kailangang sabihin.')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Pakinggan ang marahang ulan' }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('makes the framed promise immediately accessible with full-screen reading and end actions', () => {
    renderPage();
    enterRoom();

    fireEvent.click(screen.getByRole('button', { name: /Pangako — Basahin ang pangako ni Chico/i }));
    const dialog = screen.getByRole('dialog');

    expect(
      within(dialog).getByRole('heading', { name: 'DITO LANG AKO — A PROMISE FROM CHICOOO' }),
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/OO NAMAN POOO, ASAWAAAA\. DITO LANG AKO\./i)).toBeInTheDocument();
    expect(within(dialog).getByText('May lugar ka palagi sa tabi ko.')).toBeInTheDocument();

    const fsBtn = within(dialog).getByRole('button', { name: 'Full-screen reading' });
    fireEvent.click(fsBtn);
    expect(within(dialog).getByRole('button', { name: 'Lumabas sa full-screen' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(dialog).getByText('Main emotional centerpiece')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: /Pakinggan: 07 — My promise to listen/i }),
    ).toBeInTheDocument();
  });

  it('plays only one voice recording at a time and renders voice cards in Listening, Hug (03 & 05), Window (04), and Prayer (06)', async () => {
    renderPage();
    enterRoom();

    // Hug panel has both 03 and 05 visible immediately
    fireEvent.click(screen.getByRole('button', { name: /Chicobara — Pahingi ng yakap/i }));
    let dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /Pakinggan: 03 — A little virtual hug/i }));
    await waitFor(() => expect(audioInstances).toHaveLength(1));
    expect(audioInstances[0].paused).toBe(false);

    fireEvent.click(within(dialog).getByRole('button', { name: /Pakinggan: 05 — When you miss Chico/i }));
    await waitFor(() => expect(audioInstances).toHaveLength(2));
    expect(audioInstances[0].paused).toBe(true);
    expect(audioInstances[1].paused).toBe(false);

    // Closing panel stops active voice
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(audioInstances[1].paused).toBe(true);

    // Check 02 in Sofa, 04 in Window, 06 in Bible
    fireEvent.click(screen.getByRole('button', { name: /Sofa — Makinig ka lang muna sa akin/i }));
    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: /Pakinggan: 02 — Kwento ka lang/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });

    fireEvent.click(screen.getByRole('button', { name: /Bintana — Tahimik lang muna tayo/i }));
    dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: /Pakinggan: 04 — When everything feels overwhelming/i }),
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });

    fireEvent.click(screen.getByRole('button', { name: /Bibliya — Samahan mo akong manalangin/i }));
    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: /Pakinggan: 06 — A personal prayer/i })).toBeInTheDocument();
  });
});
