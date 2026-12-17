import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PahingaMunaPage from './PahingaMunaPage.jsx';

describe('PahingaMunaPage 11:11 sanctuary', () => {
  let audioCtxConstructed;

  beforeEach(() => {
    audioCtxConstructed = 0;
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function MockAudioContext() {
        audioCtxConstructed += 1;
        this.state = 'suspended';
        this.sampleRate = 44100;
        this.currentTime = 0;
        this.destination = {};
        this.createBuffer = vi.fn(() => ({
          getChannelData: () => new Float32Array(44100),
        }));
        this.createBufferSource = vi.fn(() => ({
          buffer: null,
          loop: false,
          connect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
        }));
        this.createBiquadFilter = vi.fn(() => ({
          type: 'lowpass',
          frequency: { value: 540 },
          connect: vi.fn(),
        }));
        this.createGain = vi.fn(() => ({
          gain: { value: 0, setTargetAtTime: vi.fn() },
          connect: vi.fn(),
        }));
        this.resume = vi.fn(async () => {
          this.state = 'running';
        });
        this.suspend = vi.fn(async () => {
          this.state = 'suspended';
        });
        this.close = vi.fn(async () => {
          this.state = 'closed';
        });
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

  it('renders the peaceful sanctuary with back link and ambient sound OFF by default', async () => {
    renderPage();

    expect(document.title).toBe('11:11 PM · Pahinga Muna — Para sa Aking Chica');
    expect(screen.getByRole('heading', { name: 'PAHINGA MUNA.' })).toBeInTheDocument();

    const backLinks = screen.getAllByRole('link', { name: /Library/i });
    expect(backLinks[0]).toHaveAttribute('href', '/?book=regalo&p=11');

    const soundBtn = screen.getByRole('button', {
      name: /Buksan ang marahang tunog ng ulan/i,
    });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'false');
    expect(audioCtxConstructed).toBe(0);

    fireEvent.click(soundBtn);
    await vi.waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Patayin ang marahang tunog ng ulan/i }),
      ).toHaveAttribute('aria-pressed', 'true');
    });
    expect(audioCtxConstructed).toBe(1);
  });

  it('renders the handwritten letter with exact 11:11 message and comforting closure', () => {
    renderPage();

    expect(
      screen.getByRole('heading', { name: 'Sa Mga Araw na Hindi Natin Maintindihan' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Asawa ko,')).toBeInTheDocument();
    expect(screen.getByText(/mananatili siyang bahagi ng kwento natin/i)).toBeInTheDocument();
    expect(screen.getByText(/May the Lord comfort us both/i)).toBeInTheDocument();
    expect(screen.getByText(/Ang iyong Chicooo/i)).toBeInTheDocument();
  });

  it('renders Psalm 34:18, Matthew 11:28, Psalm 46:1, prayer, and gentle closing', () => {
    renderPage();

    expect(screen.getByText('Psalm 34:18')).toBeInTheDocument();
    expect(
      screen.getByText(
        /The LORD is near to the brokenhearted and saves those who are crushed in spirit\./,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Matthew 11:28')).toBeInTheDocument();
    expect(screen.getByText('Psalm 46:1')).toBeInTheDocument();

    expect(
      screen.getByText(/Itinataas ko po sa Iyo ang mahal kong si Jersey Anne/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Idinadalangin ko rin po si Papa/i)).toBeInTheDocument();
    expect(screen.getByText(/Mama at ang buong pamilya nila/i)).toBeInTheDocument();
    expect(screen.getByText('Sa pangalan ni Hesus, Amen.')).toBeInTheDocument();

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
