import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import OurLittleHomePage from '../../pages/OurLittleHomePage.jsx';

function renderPage(initialEntry = '/our-little-home/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <OurLittleHomePage />
    </MemoryRouter>,
  );
}

describe('OurLittleHomePage', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    window.scrollTo = vi.fn();
    document.title = 'Original Title';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  it('renders landmarks, section IDs, exact quotes, clear imagined labeling, and updates/cleans up document title', () => {
    const { unmount } = renderPage();

    expect(document.title).toBe('A Little Home for Us');
    expect(screen.getByRole('heading', { level: 1, name: /A little home for us\./i })).toBeInTheDocument();

    for (const id of ['today', 'the-words', 'our-home', 'prayer', 'letter']) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }

    // Actual-day quotes and separation from imagined scenes
    expect(screen.getByText(/TODAY · JANUARY 1, 2027/i)).toBeInTheDocument();
    expect(screen.getByText(/An imagined little scene inspired by today/i)).toBeInTheDocument();
    expect(screen.getByText(/“STAY HYDRATED, ASAWAAAA!”/i)).toBeInTheDocument();
    expect(screen.getByText(/Magpahinga po\./i)).toBeInTheDocument();
    expect(screen.getByText(/“CAN'T WAIT! 😭”/)).toBeInTheDocument();
    expect(screen.getByText(/“BUT WE NEED TO\. ♥️”/)).toBeInTheDocument();
    expect(screen.getByText(/“I'M SOOO EXCITEEED TO OUR FUTURE\. ♥️”/)).toBeInTheDocument();
    expect(screen.getByText(/SOMEDAY · LORD WILLING/i)).toBeInTheDocument();
    expect(screen.getByText(/not photos of a house we already live in/i)).toBeInTheDocument();

    // Closing dedication appears once
    expect(screen.getAllByText(/FOR MY BEAUTIFUL CHICAAAA, FROM YOUR CHICOOOO\./i)).toHaveLength(1);

    // Prayer & closing letter are readable immediately without requiring clicks
    expect(screen.getByRole('heading', { name: /A prayer for the home we hope to build/i })).toBeInTheDocument();
    expect(screen.getByText(/IN JESUS' NAME, AMEN\./i)).toBeInTheDocument();
    expect(screen.getByText(/MY DEAREST CHICAAAA, MY BEAUTIFUL ASAWAAAA KOOOO,/i)).toBeInTheDocument();
    expect(screen.getByText(/A home is something we build with care, long before we share a key\./i)).toBeInTheDocument();

    // Links to New Year 2027 and Library
    expect(screen.getByRole('link', { name: /Revisit our New Year letter/i })).toHaveAttribute('href', '/new-year-2027/');
    expect(screen.getByRole('link', { name: /Return to our library/i })).toHaveAttribute('href', '/?book=regalo&p=19');

    unmount();
    expect(document.title).toBe('Original Title');
  });

  it('switches across all four rooms, activates every object with accurate ownership, and resets stale selection', async () => {
    const user = userEvent.setup();
    renderPage();

    const region = screen.getByRole('region', { name: /The bedroom/i });
    const liveNote = () => within(region).getByRole('status');

    // Bedroom objects & capybara ownership
    expect(screen.getByRole('button', { name: 'Bedroom' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(region).getByRole('button', { name: 'Glass of water' }));
    expect(liveNote()).toHaveTextContent(/DRINK WATER POOO, ASAWAAAA KOOOO\./i);

    await user.click(within(region).getByRole('button', { name: 'Capybaras' }));
    expect(liveNote()).toHaveTextContent(/CHICOOOBARA AT CHICAAABARAAA/i);
    expect(liveNote()).toHaveTextContent('CHICOOOBARA belongs to Chica');
    expect(liveNote()).toHaveTextContent('CHICAAABARAAA belongs to Chico');

    await user.click(within(region).getByRole('button', { name: 'Lamp' }));
    expect(liveNote()).toHaveTextContent(/PAHINGA KA NA POO\. MAY BUKAS PA\./i);

    // Kitchen — stale selection clears on room change
    await user.click(screen.getByRole('button', { name: 'Kitchen' }));
    expect(screen.getByRole('button', { name: 'Kitchen' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'The kitchen' })).toBeInTheDocument();
    expect(liveNote()).toHaveTextContent(/Tap one of the details below the photo/i);

    await user.click(within(region).getByRole('button', { name: 'Two mugs' }));
    expect(liveNote()).toHaveTextContent(/ISANG TIMPLA PARA SA'YO, ISANG TIMPLA PARA SA'KIN\./i);
    await user.click(within(region).getByRole('button', { name: 'Breakfast plate' }));
    expect(liveNote()).toHaveTextContent(/KAIN KA POO MUNA, MAHAL KOOOO\./i);
    await user.click(within(region).getByRole('button', { name: 'Small recipe card' }));
    expect(liveNote()).toHaveTextContent(/SUMUBOK TAYO NG BAGONG RECIPE, TAYONG DALAWA\./i);

    // Living room via Next button
    await user.click(screen.getByRole('button', { name: 'Next room' }));
    expect(screen.getByRole('heading', { name: 'The living room / terrace' })).toBeInTheDocument();
    await user.click(within(region).getByRole('button', { name: 'Sofa' }));
    expect(liveNote()).toHaveTextContent(/KWENTO KA LANG POO\. NAKIKINIG ANG CHICOOOO MOOO\./i);
    await user.click(within(region).getByRole('button', { name: 'Window' }));
    expect(liveNote()).toHaveTextContent(/MUNTING PAHINGA HABANG PALUBOG ANG ARAW\./i);
    await user.click(within(region).getByRole('button', { name: 'Plant' }));
    expect(liveNote()).toHaveTextContent(/MGA BAGAY NA INAALAGAAN, UNTI-UNTING LUMALAGO\./i);

    // Prayer corner via Next button & bracelet ownership
    await user.click(screen.getByRole('button', { name: 'Next room' }));
    expect(screen.getByRole('heading', { name: 'The prayer corner' })).toBeInTheDocument();
    await user.click(within(region).getByRole('button', { name: 'Bible' }));
    expect(liveNote()).toHaveTextContent(/MAY THE LORD GUIDE OUR STEPS\./i);
    await user.click(within(region).getByRole('button', { name: 'Two bracelets' }));
    expect(liveNote()).toHaveTextContent('Matthew 19:26 belongs to Chico');
    expect(liveNote()).toHaveTextContent('Philippians 4:13 belongs to Chica');
    await user.click(within(region).getByRole('button', { name: 'Notebook' }));
    expect(liveNote()).toHaveTextContent(/MGA PANALANGING IPINAGKAKATIWALA NATIN KAY LORD\./i);
    expect(screen.getByText(/Matthew 19:26 · Philippians 4:13 · Proverbs 16:9/)).toBeInTheDocument();

    // Previous button goes back to Living room
    await user.click(screen.getByRole('button', { name: 'Previous room' }));
    expect(screen.getByRole('heading', { name: 'The living room / terrace' })).toBeInTheDocument();

    // Replay resets to Bedroom with no selected object
    await user.click(screen.getByRole('button', { name: /Explore the rooms again/i }));
    expect(screen.getByRole('heading', { name: 'The bedroom' })).toBeInTheDocument();
    expect(liveNote()).toHaveTextContent(/Tap one of the details below the photo/i);
  });

  it('keeps room controls and copy usable when a room image fails to load', () => {
    renderPage();
    const roomImg = screen.getByAltText(/small shared bedroom with a wooden bed frame/i);
    fireEvent.error(roomImg);

    expect(screen.getByRole('img', { name: /small shared bedroom with a wooden bed frame/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Glass of water' })).toBeEnabled();
    expect(screen.getByText(/PAGKATAPOS NATING MAGPALIT NG BEDSHEET/i)).toBeInTheDocument();
  });

  it('keeps sound off by default and shows Sound unavailable if Web Audio is unsupported', async () => {
    const user = userEvent.setup();
    const origAC = window.AudioContext;
    const origWebkitAC = window.webkitAudioContext;
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;

    try {
      renderPage();
      const soundBtn = screen.getByRole('button', { name: /Quiet ambience/i });
      expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

      await user.click(soundBtn);
      expect(screen.getByRole('button', { name: /Sound unavailable/i })).toHaveAttribute('aria-pressed', 'false');
    } finally {
      window.AudioContext = origAC;
      window.webkitAudioContext = origWebkitAC;
    }
  });

  it('supports optional letter fold and reopen toggle while defaulting to readable', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByText(/MAHAL NA MAHAL NA MAHAL KITAAAA, ASAWAAAAAAA KOOOOOOOO\./i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fold letter' }));
    expect(screen.queryByText(/MAHAL NA MAHAL NA MAHAL KITAAAA, ASAWAAAAAAA KOOOOOOOO\./i)).not.toBeInTheDocument();

    const reopenButtons = screen.getAllByRole('button', { name: 'Open my letter' });
    await user.click(reopenButtons[0]);
    expect(screen.getByText(/MAHAL NA MAHAL NA MAHAL KITAAAA, ASAWAAAAAAA KOOOOOOOO\./i)).toBeInTheDocument();
  });

  it('syncs interactive photo hotspots with the object note panel and detail buttons', async () => {
    const user = userEvent.setup();
    renderPage();

    const region = screen.getByRole('region', { name: /The bedroom/i });
    const hotspot = within(region).getByRole('button', { name: 'Inspect Capybaras in the room' });
    const chip = within(region).getByRole('button', { name: 'Capybaras' });

    expect(hotspot).toHaveAttribute('aria-pressed', 'false');
    expect(chip).toHaveAttribute('aria-pressed', 'false');

    await user.click(hotspot);
    expect(hotspot).toHaveAttribute('aria-pressed', 'true');
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(within(region).getByRole('status')).toHaveTextContent(/CHICOOOBARA belongs to Chica/i);
  });

  it('wires hero and room skip CTAs to scroll to target sections', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Come inside' }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });
});
