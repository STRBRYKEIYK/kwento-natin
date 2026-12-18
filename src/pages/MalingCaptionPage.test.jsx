import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MalingCaptionPage from './MalingCaptionPage.jsx';
import { MALING_CAPTION_MUSIC } from '../maling-caption/useMalingCaptionAudio.js';

vi.mock('../maling-caption/ChocoStage.jsx', () => ({
  default: ({ revealed }) => (
    <div data-testid="mock-choco-stage" data-revealed={revealed ? 'true' : 'false'}>
      Mock 3D CHOCOOO Render
    </div>
  ),
}));

describe('MalingCaptionPage 11:11 interactive story & secret finale', () => {
  let audioInstances;

  beforeEach(() => {
    audioInstances = [];
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal('requestAnimationFrame', (cb) => {
      cb();
      return 1;
    });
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
      <MemoryRouter initialEntries={['/maling-caption/']}>
        <MalingCaptionPage />
      </MemoryRouter>,
    );
  }

  it('keeps CHOCOOO hidden on initial load, connects back to Library, and keeps music OFF by default', async () => {
    const { container } = renderPage();

    expect(document.title).toBe('11:11 PM · MALING CAPTION, TAMANG TAO');
    expect(screen.getByRole('heading', { name: 'MALING CAPTION, TAMANG TAO.' })).toBeInTheDocument();
    expect(screen.getByText(/MAY MALI POOO SA MGA PICTURE KANINA, ASAWAAAA\./)).toBeInTheDocument();

    const backLink = screen.getByRole('link', { name: /Library/i });
    expect(backLink).toHaveAttribute('href', '/?book=regalo&p=12');

    // Secret finale must not appear before the postscript is opened.
    const initialText = container.textContent || '';
    expect(initialText).not.toMatch(/CHOCOOO|REGISTERED|ADV 160/i);

    const topSongBtn = screen.getByRole('button', {
      name: /Patugtugin ang The Woman I Love \(cover ni Chico\)/i,
    });
    expect(topSongBtn).toHaveAttribute('aria-pressed', 'false');
    expect(audioInstances).toHaveLength(0);

    fireEvent.click(topSongBtn);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /I-pause ang The Woman I Love \(cover ni Chico\)/i }),
      ).toHaveAttribute('aria-pressed', 'true');
    });
    expect(audioInstances[0].src).toBe(MALING_CAPTION_MUSIC.src);
    expect(audioInstances[0].loop).toBe(true);
  });

  it('walks through the fruit puzzle, portrait confirmation, memories, 11:11 letter, postscript, and CHOCOOO reveal + replay', async () => {
    const { container } = renderPage();

    // Scene A: Open puzzle
    fireEvent.click(screen.getByRole('button', { name: 'AYUSIN NATIN' }));
    const pic1 = screen.getByRole('article', { name: /PICTURE 01/i });
    const pic2 = screen.getByRole('article', { name: /PICTURE 02/i });

    // Wrong guess gets a gentle nudge and does not advance
    fireEvent.click(within(pic1).getByRole('button', { name: 'SAGING' }));
    expect(within(pic1).getByText(/SAGING PA RIN\?!/i)).toBeInTheDocument();
    expect(screen.queryByText(/Pano naging mansanas yan asawaaa\?/i)).not.toBeInTheDocument();

    // Correct both photos
    fireEvent.click(within(pic1).getByRole('button', { name: 'MANSANAS' }));
    expect(within(pic1).getByText('AYYYY, MANSANAS PALA!')).toBeInTheDocument();

    fireEvent.click(within(pic2).getByRole('button', { name: 'SAGING' }));
    expect(within(pic2).getByText('SA WAKAS, TAMA NA ANG SAGING! HSHSHSHHSSH!')).toBeInTheDocument();

    expect(screen.getByText(/Pano naging mansanas yan asawaaa\?/)).toBeInTheDocument();
    expect(screen.getByText(/CHICAAAA · 6:14 PM/)).toBeInTheDocument();
    expect(screen.getByText('BALIKTAD POOO PALA YUNG PICTUR SHHSHSHSHSHSHS')).toBeInTheDocument();

    // Scene B: Portrait
    fireEvent.click(screen.getByRole('button', { name: 'TINGNAN NATIN' }));
    expect(screen.getByText('CRUSH KO.')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/CHOCOOO|REGISTERED/i);

    fireEvent.click(screen.getByRole('button', { name: 'SIGURADUHIN MUNA' }));
    expect(screen.getByText('ASAWAAAA KO RIN PALA.')).toBeInTheDocument();
    expect(screen.getByText(/IKAW NA NGA YUNG ASAWA KO/i)).toBeInTheDocument();

    // Scene C: Memories
    fireEvent.click(screen.getByRole('button', { name: 'MAY GUSTO PA AKONG SABIHIN' }));
    expect(screen.getByRole('heading', { name: 'MGA MUNTING SANDALI NGAYONG ARAW' })).toBeInTheDocument();
    expect(screen.getByText('Yung Baliktad na Prutas')).toBeInTheDocument();
    expect(screen.getByText('Yung Call Natin Kanina')).toBeInTheDocument();

    // Volume slider updates audio
    const volumeSliders = screen.getAllByLabelText('Volume ng The Woman I Love');
    fireEvent.change(volumeSliders[0], { target: { value: '0.8' } });
    expect(volumeSliders[0]).toHaveValue('0.8');

    // Scene D: 11:11 Letter + Postscript
    fireEvent.click(screen.getByRole('button', { name: 'BUKSAN ANG 11:11 LETTER' }));
    expect(screen.getByText('MY DEAREST JERSEY ANNE,')).toBeInTheDocument();
    expect(screen.getByText('— CHICOOO MO')).toBeInTheDocument();
    expect(screen.getByText(/P\.S\. ASAWAAAA\.\.\. MAY ISA PA PALANG CAPTION/)).toBeInTheDocument();

    // Still zero CHOCOOO leak before clicking postscript
    expect(container.textContent).not.toMatch(/CHOCOOO|REGISTERED/i);

    // Scene E: Open postscript -> waiting for registration
    fireEvent.click(screen.getByRole('button', { name: 'ANO NA NAMAN YAN, CHICOOO?' }));
    await waitFor(() => {
      expect(screen.getByTestId('mock-choco-stage')).toHaveAttribute('data-revealed', 'false');
    });
    expect(screen.getByText('WAITING FOR REGISTRATION')).toBeInTheDocument();
    expect(screen.queryByText('ACTIVE — REGISTERED')).not.toBeInTheDocument();

    // Tap CHOCOOO caption -> REGISTERED!
    fireEvent.click(screen.getByRole('button', { name: /WAITING FOR REGISTRATION/i }));
    expect(screen.getByText('REGISTERED!')).toBeInTheDocument();
    expect(screen.getByText('REGISTERED NA SI CHOCOOOOO!!!')).toBeInTheDocument();
    expect(screen.getByText('ACTIVE — REGISTERED')).toBeInTheDocument();
    expect(screen.getByText('ASSIGNED')).toBeInTheDocument();
    expect(screen.getByText('December 18, 2026')).toBeInTheDocument();
    expect(screen.getByText('MALING CAPTION KANINA. TAMANG TAO PALAGI.')).toBeInTheDocument();

    // Privacy guardrails: no private IDs or sensitive medical disclosures
    const fullText = container.textContent || '';
    for (const forbidden of ['ltms', 'chassis', 'engine number', 'mv file', 'miscarriage', 'raspa']) {
      expect(fullText.toLowerCase()).not.toContain(forbidden);
    }

    // Replay resets back to opening screen and hides finale
    fireEvent.click(screen.getByRole('button', { name: 'ULITIN MULA SIMULA' }));
    expect(screen.queryByText('REGISTERED NA SI CHOCOOOOO!!!')).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/CHOCOOO|REGISTERED/i);
  });
});
