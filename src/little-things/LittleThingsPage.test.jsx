import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LittleThingsPage from '../pages/LittleThingsPage.jsx';
import { EXPERIENCE_CONFIG } from './config/experienceConfig.js';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/little-things']}>
      <LittleThingsPage />
    </MemoryRouter>,
  );
}

describe('LittleThingsPage — The Little Things I Keep (11:11 PM Digital Scrapbook)', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    window.scrollTo = vi.fn();
    vi.stubGlobal(
      'matchMedia',
      vi.fn(query => ({
        matches: query.includes('reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the 11:11 PM sealed envelope opening with zero countdown, login, or form', () => {
    renderPage();

    expect(document.title).toBe(EXPERIENCE_CONFIG.browserTitle);
    expect(screen.getAllByText('11:11 PM').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('THE LITTLE THINGS I KEEP')).toBeInTheDocument();
    expect(screen.getByText('A Little Piece of You, Wherever I Go.')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Some moments are small enough to fit in a pocket, yet precious enough to keep in my heart\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Open the sealed envelope addressed to Chica/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(document.querySelector('form')).toBeNull();
    expect(document.querySelector('input')).toBeNull();
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('unfolds Chapter One verbatim and renders all interactive chapters after opening the envelope', async () => {
    renderPage();

    fireEvent.click(
      screen.getByRole('button', { name: /Open the sealed envelope addressed to Chica/i }),
    );

    // Chapter One verbatim letter
    expect(screen.getByText('MY DEAREST CHICAAAA KOOOO,')).toBeInTheDocument();
    expect(screen.getByText('THANK YOU POO FOR TODAY.')).toBeInTheDocument();
    expect(
      screen.getByText(
        /SALAMAT SA MGA SALITANG NAGTURO SAAKIN, SA MGA KWENTONG IBINAHAGI MO, AT SA MGA MUNTING SANDALING PINAGSAMAHAN NATIN\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /MAY TAMIS AT MAY PAIT DIN PALA ANG PAGMAMAHAL\. ANG TAMIS AY NAPAKASARAP ALALAHANIN, AT ANG PAIT AY MAAARING MAGING MAHALAGANG ARAL\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /GUSTO KONG GAMITIN ANG MGA ARAL NA YON PARA MAS MATUTO, LUMAGO, AT MAGING MAS MABUTING TAO SA TULONG AT BIYAYA NG PANGINOON\./i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('MAHAL NA MAHAL KITAAAA, ASAWAAA KOOOO.')).toBeInTheDocument();

    // Wait for lazy-loaded ScrapbookJourney (Chapters 2-5 + Final Prayer)
    await waitFor(() => {
      expect(screen.getByText('The Little Memories of Today')).toBeInTheDocument();
    });

    // Chapter Two — all 6 keepsakes
    for (const title of [
      'The Sweetest Breakfast',
      'A Royal Little Delivery',
      "CHICOOOBARA's Photoshoot",
      'A Birthday Card Worth Keeping',
      'Alagang Chicooo',
      'Our Experimental Dinner',
    ]) {
      expect(screen.getAllByText(title).length).toBeGreaterThanOrEqual(1);
    }

    // Flip first keepsake, test 2-shot toggle on real photo keepsake, and inspect modal
    const flipButtons = screen.getAllByRole('button', { name: /Turn over/i });
    fireEvent.click(flipButtons[0]);
    expect(flipButtons[0]).toHaveAttribute('aria-pressed', 'true');

    const chicoToggle = screen.getByRole('button', {
      name: /Switch photo for CHICOOOBARA's Photoshoot/i,
    });
    expect(screen.getByText(/with Naka, the blue-haired doll \(naka-nganga!\)/i)).toBeInTheDocument();
    fireEvent.click(chicoToggle);
    expect(chicoToggle).toHaveTextContent('Photo 2/2');

    fireEvent.click(screen.getByRole('button', { name: /Inspect A Birthday Card Worth Keeping closer/i }));
    expect(
      screen.getByRole('dialog', { name: /Keepsake: A Birthday Card Worth Keeping/i }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Café Mary Grace tag/i }));
    expect(screen.getByAltText(/gold cord and round gift tag/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Chapter Three — vintage suitcase opens and reveals all 4 keepsakes + exact banner
    expect(
      screen.getByText(
        'SAAN MAN AKO MAKARATING, MAY MUNTING BAHAGI NG PAGMAMAHAL MO NA DALA-DALA KO.',
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Unlatch & open the suitcase/i }));
    for (const label of [
      'Photobooth Pictures',
      'Travel Essentials',
      'Sunflower Crochet',
      'CHICAAABARAAA',
    ]) {
      expect(screen.getByRole('tab', { name: new RegExp(label, 'i') })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole('tab', { name: /CHICAAABARAAA/i }));
    await waitFor(() => {
      expect(screen.getByText(/softest little piece of home/i)).toBeInTheDocument();
    });

    // Chapter Four — Three Days in Ilocos
    expect(screen.getByText('Three Days in Ilocos')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Dec 28/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Dec 29/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Dec 30/i })).toBeInTheDocument();
    expect(
      screen.getByText('MAMIMISS KITA SA TATLONG ARAW NA NASA ILOCOS AKO, ASAWAAA KOOOO.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('IKUKWENTO KO SAYO YUNG MGA MAGAGANDANG MAKIKITA KO ROON.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'SANA SA SUSUNOD, MGA GAMIT NA NATING DALAWA ANG INIHAHANDA KO PARA SA BIYAHE.',
      ),
    ).toBeInTheDocument();

    // Chapter Five — Our Little Farmhouse
    expect(screen.getByText('Our Little Farmhouse')).toBeInTheDocument();
    expect(screen.getByText('Imagined Future Concept')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Garage for Choco/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Veranda & Coffee/i })).toBeInTheDocument();
    expect(
      screen.getByText('MAY ISANG MUNTING PANGARAP AKONG GUSTONG BUUIN NANG PAUNTI-UNTI.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /ISANG TAHANANG MAY SIMPLENG KALIGAYAHAN, MGA UMAGANG MAGKATABI TAYONG NAGKAKAPE/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /HINDI MAN POO AGAD-AGAD, SANA SA TAMANG PANAHON AT SA BIYAYA NG PANGINOON/i,
      ),
    ).toBeInTheDocument();

    // Final Chapter — Tonight's Prayer
    expect(screen.getByText("Tonight's Prayer")).toBeInTheDocument();
    expect(
      screen.getByText(
        /DALANGIN KO NGAYONG GABI ANG KAGALINGAN NI PAPA, ANG KALAKASAN NI MAMA/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /DALANGIN KO RIN NA BIGYAN KA NG PANGINOON NG MAGINHAWANG PAKIRAMDAM/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('HINDI MO KAILANGANG SUMAGOT SA LIHAM NA ITO, MAHAL KOOOO.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('I JUST WANTED TO LEAVE YOU SOMETHING BEAUTIFUL BEFORE THE DAY ENDS.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('I LOVEEEEEE YOUUUUUUUU SOOOO MUCHHHHHH ASAWAAAAAAA KOOOOOOO!'),
    ).toBeInTheDocument();
    expect(screen.getByText('Always with love,')).toBeInTheDocument();
    expect(screen.getByText('Your Chico.')).toBeInTheDocument();

    // Still no form or response requirement anywhere
    expect(document.querySelector('form')).toBeNull();
    expect(document.querySelector('input')).toBeNull();
    expect(document.querySelector('textarea')).toBeNull();
  });
});
