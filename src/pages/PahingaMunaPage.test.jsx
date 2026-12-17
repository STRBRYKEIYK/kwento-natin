import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PahingaMunaPage from './PahingaMunaPage.jsx';
import { PAHINGA_MUSIC } from '../pahinga-muna/usePahingaAudio.js';

describe('PahingaMunaPage 11:11 sanctuary', () => {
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
          loop: false,
          preload: 'none',
          volume: 1,
          paused: true,
          onplaying: null,
          onpause: null,
          onerror: null,
          play: vi.fn(async () => {
            instance.paused = false;
            instance.onplaying?.();
          }),
          pause: vi.fn(() => {
            instance.paused = true;
            instance.onpause?.();
          }),
          removeAttribute: vi.fn(),
          load: vi.fn(),
        };
        audioInstances.push(instance);
        return instance;
      }),
    );
  });

  function renderPage() {
    return render(
      <MemoryRouter initialEntries={['/pahinga-muna/']}>
        <PahingaMunaPage />
      </MemoryRouter>,
    );
  }

  it('renders editorial sanctuary, back link, and Rainbow cover music OFF by default', async () => {
    renderPage();

    expect(document.title).toBe('Pahinga Muna');
    expect(screen.getByRole('heading', { name: 'PAHINGA MUNA, MAHAL KO.' })).toBeInTheDocument();
    expect(screen.getByText('Hindi mo kailangang maging okay agad.')).toBeInTheDocument();

    const backLinks = screen.getAllByRole('link', { name: /Library/i });
    expect(backLinks[0]).toHaveAttribute('href', '/?book=regalo&p=11');

    const musicBtn = screen.getByRole('button', {
      name: /Patugtugin ang Rainbow \(cover ni Chico\)/i,
    });
    expect(musicBtn).toHaveAttribute('aria-pressed', 'false');
    expect(audioInstances).toHaveLength(0);

    fireEvent.click(musicBtn);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /I-pause ang Rainbow \(cover ni Chico\)/i }),
      ).toHaveAttribute('aria-pressed', 'true');
    });
    expect(audioInstances[0].src).toBe(PAHINGA_MUSIC.src);
    expect(audioInstances[0].loop).toBe(true);

    fireEvent.click(
      screen.getByRole('button', { name: /I-pause ang Rainbow \(cover ni Chico\)/i }),
    );
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Patugtugin ang Rainbow \(cover ni Chico\)/i }),
      ).toHaveAttribute('aria-pressed', 'false');
    });
  });

  it('renders the handwritten letter with exact 11:11 message and comforting closure', () => {
    renderPage();

    expect(
      screen.getByRole('heading', { name: 'Sa Mga Araw na Hindi Natin Maintindihan' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Asawa ko,')).toBeInTheDocument();
    expect(screen.getByText(/mananatili siyang bahagi ng kwento natin/i)).toBeInTheDocument();
    expect(screen.getByText(/May the Lord comfort us both/i)).toBeInTheDocument();
    expect(screen.getAllByText(/— Ang Chicooo mo/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renders prayer disclosure, Psalm 34:18, Matthew 11:28, Psalm 46:1, and gentle closing', () => {
    renderPage();

    expect(screen.getByText('Isang Panalangin Para Sa’yo')).toBeInTheDocument();
    expect(
      screen.getByText(/Itinataas ko po sa Iyo ang mahal kong si Jersey Anne/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Idinadalangin ko rin po si Papa/i)).toBeInTheDocument();
    expect(screen.getByText(/Mama at ang buong pamilya nila/i)).toBeInTheDocument();
    expect(screen.getByText('Sa pangalan ni Hesus, Amen.')).toBeInTheDocument();

    expect(screen.getByText('Psalm 34:18')).toBeInTheDocument();
    expect(
      screen.getByText(
        /The LORD is near to the brokenhearted and saves those who are crushed in spirit\./,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Matthew 11:28')).toBeInTheDocument();
    expect(screen.getByText('Psalm 46:1')).toBeInTheDocument();

    expect(
      screen.getByText('“Hindi mo kailangang maging okay agad, mahal ko.”'),
    ).toBeInTheDocument();
  });

  it('enforces simplicity and privacy guardrails with no forms or sensitive disclosures', () => {
    const { container } = renderPage();

    expect(container.querySelector('textarea')).toBeNull();
    expect(container.querySelector('input')).toBeNull();
    expect(container.querySelector('form')).toBeNull();

    const text = container.textContent || '';
    for (const forbidden of ['miscarriage', 'raspa', 'bleeding', 'pads', 'memorial']) {
      expect(text.toLowerCase()).not.toContain(forbidden);
    }
  });
});
