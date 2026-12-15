import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MusubiPage from './MusubiPage.jsx';

describe('MusubiPage 11:11 special', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  });

  function renderPage() {
    return render(
      <MemoryRouter initialEntries={['/musubi/']}>
        <MusubiPage />
      </MemoryRouter>,
    );
  }

  it('renders hero shortcuts, library back link, Chapter 1 Lutong reference, and Chapter 2 without invented reactions', () => {
    renderPage();

    expect(document.title).toBe('11:11 PM · MUSUBI — I MISS YOUUU BIBI!!!');
    expect(screen.getByRole('heading', { name: 'Made by Chico. Taught by Chica.' })).toBeInTheDocument();
    expect(screen.getByText('From your hands, to mine, to our future kitchen.')).toBeInTheDocument();

    const backLink = screen.getByRole('link', { name: 'Regalos' });
    expect(backLink).toHaveAttribute('href', '/?book=regalo&p=8');

    const lutongLink = screen.getByRole('link', { name: /Revisit Lutong May Pagmamahal/i });
    expect(lutongLink).toHaveAttribute('href', '/lutong-pagmamahal');

    const shortcuts = screen.getByLabelText('Quick section shortcuts');
    expect(within(shortcuts).getByRole('link', { name: /Her Recipe/i })).toHaveAttribute('href', '#chapter-4');
    expect(within(shortcuts).getByRole('link', { name: /Cooking Diary/i })).toHaveAttribute('href', '#chapter-5');
    expect(within(shortcuts).getByRole('link', { name: /Build Musubi/i })).toHaveAttribute('href', '#chapter-6');
    expect(within(shortcuts).getByRole('link', { name: /Final Letter/i })).toHaveAttribute('href', '#chapter-8');

    const revealBtn = screen.getByRole('button', { name: /Reveal the Two Musubi Messages/i });
    fireEvent.click(revealBtn);
    expect(screen.getByText(/MAPAININIT POOOO YUNG MUSUBI PARA KINA PAPA AT MAMA/i)).toBeInTheDocument();
  });

  it('opens and closes the mobile chapter jump drawer and supports copy recipe', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    renderPage();

    const trigger = screen.getByRole('button', { name: /Ch\.\s*\d{2}\/08/i });
    fireEvent.click(trigger);

    const drawer = screen.getByRole('dialog', { name: 'Jump to any chapter' });
    expect(drawer).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: /06\s*Build Musubi/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Jump to any chapter' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Copy Recipe' }));
    expect(await screen.findByText('Copied recipe!')).toBeInTheDocument();
  });

  it('unlocks Kiss Muna and displays original Chica recipe separately from practical notes', () => {
    renderPage();

    expect(screen.getByText('OKAY')).toBeInTheDocument();
    expect(screen.getByText('UNA')).toBeInTheDocument();
    expect(screen.getByText('KISS MUNA')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tap to Send Kiss Muna/i }));
    expect(screen.getByText('Recipe access granted. Kiss payment received!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Jump to Her Recipe/i })).toHaveAttribute('href', '#chapter-4');

    expect(screen.getByText(/🍙 MUSUBI - I MISS YOUUU BIBI!!!/)).toBeInTheDocument();
    expect(screen.getByText(/Chef Jersey Anne/)).toBeInTheDocument();
    expect(screen.getByText(/1\. PREPARE THE JAPANESE RICE/)).toBeInTheDocument();
    expect(screen.getByText(/7\. WRAP THE NORI/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Original Message Facsimile' }));
    expect(screen.getByText(/WhatsApp Archival Facsimile/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Practical Kitchen Notes' }));
    expect(screen.getByText(/fully cooked steamed eggs/i)).toBeInTheDocument();
    expect(screen.queryByText(/mirin/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sake/i)).not.toBeInTheDocument();
  });

  it('enforces exact 6-step bottom-to-top assembly, supports one-tap quick add, back/reset/skip, and reveals finished photo', () => {
    renderPage();
    const builder = screen.getByTestId('musubi-builder');

    // Out-of-order tap: rice before nori/egg/sauce gives gentle hint without advancing
    fireEvent.click(within(builder).getByRole('button', { name: /4\. Molded Japanese Rice/i }));
    expect(within(builder).getByText(/Start from the bottom!/i)).toBeInTheDocument();
    expect(within(builder).getByText(/Step 0 of 6/)).toBeInTheDocument();

    // One-tap quick add advances step 1
    fireEvent.click(within(builder).getByRole('button', { name: /Add Next Layer: 1\. Nori Strip/i }));
    expect(within(builder).getByText(/Step 1 of 6/)).toBeInTheDocument();

    // Try spam out of order
    fireEvent.click(within(builder).getByRole('button', { name: /5\. Glazed Chicken Spam/i }));
    expect(within(builder).getByRole('status')).toHaveTextContent(/Next comes the rectangular steamed egg/i);
    expect(within(builder).getByText(/Step 1 of 6/)).toBeInTheDocument();

    // Test Back
    fireEvent.click(within(builder).getByRole('button', { name: 'Back' }));
    expect(within(builder).getByText(/Step 0 of 6/)).toBeInTheDocument();

    const tray = within(builder).getByRole('group', { name: /Musubi ingredients in assembly order/i });

    // Complete exact order: Nori -> Steamed Egg -> Glossy Sauce -> Molded Rice -> Chicken Spam -> Wrap Nori
    fireEvent.click(within(tray).getByRole('button', { name: /1\. Nori Strip/i }));
    fireEvent.click(within(tray).getByRole('button', { name: /2\. Rectangular Steamed Egg/i }));
    fireEvent.click(within(tray).getByRole('button', { name: /3\. Thin Glossy Teriyaki-Style Sauce/i }));
    fireEvent.click(within(tray).getByRole('button', { name: /4\. Molded Japanese Rice/i }));
    fireEvent.click(within(tray).getByRole('button', { name: /5\. Glazed Chicken Spam/i }));
    fireEvent.click(within(tray).getByRole('button', { name: /6\. Wrap the Nori Around/i }));

    expect(within(builder).getByText(/Step 6 of 6/)).toBeInTheDocument();
    expect(within(builder).getAllByText('ASAWAAAA, SUCCESSFUL NA ANG ATING MUSUBI!').length).toBeGreaterThan(0);
    expect(within(builder).getByText(/ASAWAAAA SUCCESS FULLL NA OOO ANG ATING MUSUBI MWUAAAAAAAAAAAA/)).toBeInTheDocument();

    // Inspect layered stack & check Reset + Skip
    fireEvent.click(within(builder).getByRole('button', { name: 'Inspect Layered Stack' }));
    expect(builder.querySelector('[data-layer="sauce"]')).toBeInTheDocument();
    expect(builder.querySelector('[data-layer="wrap"]')).toBeInTheDocument();

    fireEvent.click(within(builder).getByRole('button', { name: 'Reset' }));
    expect(within(builder).getByText(/Step 0 of 6/)).toBeInTheDocument();

    fireEvent.click(within(builder).getByRole('button', { name: 'Skip to Finished Photo' }));
    expect(within(builder).getByText(/Step 6 of 6/)).toBeInTheDocument();
  });

  it('renders celebration certificate, video posters, lightbox, and someday ending screen', () => {
    const { container } = renderPage();

    expect(screen.getByRole('heading', { name: 'OUR MUSUBI IS SUCCESSFUL!' })).toBeInTheDocument();
    expect(screen.getByText('Made by Chico. Taught by Chica. Made with love.')).toBeInTheDocument();
    expect(screen.getByText('NAPAGOD PEROOO WORTH ITTT!')).toBeInTheDocument();

    expect(screen.getByText('OUR FIRST COLLABORATIVE MUSUBI')).toBeInTheDocument();
    expect(screen.getByText('Jersey Anne Panganiban')).toBeInTheDocument();
    expect(screen.getByText('Keith Wilhelm Felipe')).toBeInTheDocument();

    // Videos must include poster attribute
    const videos = [...container.querySelectorAll('video')];
    expect(videos.length).toBeGreaterThanOrEqual(4);
    for (const v of videos) {
      expect(v).toHaveAttribute('poster');
    }

    // Lightbox open & Escape close
    fireEvent.click(screen.getByRole('button', { name: /View larger photo: The Broken Chicken Spam Incident/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Someday future framing & ending screen
    expect(screen.getByText('SOMEDAY · OUR FUTURE KITCHEN')).toBeInTheDocument();
    expect(screen.getByText('You made it for me.')).toBeInTheDocument();
    expect(screen.getByText('You taught me how to make it.')).toBeInTheDocument();
    expect(screen.getByText("We'll make it together.")).toBeInTheDocument();
  });
});
