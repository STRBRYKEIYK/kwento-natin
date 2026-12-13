import React from 'react';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MayIlawPage from './MayIlawPage.jsx';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/may-ilaw']}>
      <MayIlawPage />
    </MemoryRouter>,
  );
}

describe('MayIlawPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the nocturnal arrival scene with front door CTA and library link', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: /May ilaw na naghihintay sa'yo\./i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Buksan ang pinto$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Bumalik sa Library/i })).toHaveAttribute('href', '/');
  });

  it('walks through all six scenes, unseals the final letter, sends a hug, and loops home', async () => {
    vi.useFakeTimers();
    renderPage();

    // Open the front door (with golden light transition)
    fireEvent.click(screen.getByRole('button', { name: /^Buksan ang pinto$/i }));
    await act(async () => {
      vi.advanceTimersByTime(520);
    });

    expect(screen.getByRole('heading', { name: /01 · Sa may pintuan/i })).toBeInTheDocument();

    // Inspect an interactive hotspot in the doorway
    fireEvent.click(screen.getByRole('button', { name: /Helmets nina Chico at Chica/i }));
    expect(screen.getByText(/Dalawang helmet na magkatabi sa sabitan/i)).toBeInTheDocument();

    // Kitchen
    fireEvent.click(screen.getByRole('button', { name: /Punta tayo sa kusina/i }));
    expect(screen.getByRole('heading', { name: /02 · Sa kusina/i })).toBeInTheDocument();

    // Terrace
    fireEvent.click(screen.getByRole('button', { name: /Tara sa terrace/i }));
    expect(screen.getByRole('heading', { name: /03 · Sa terrace/i })).toBeInTheDocument();

    // Warm light / prayer
    fireEvent.click(screen.getByRole('button', { name: /May isa pa akong ipapakita/i }));
    expect(screen.getByRole('heading', { name: /04 · Ang ilaw na iiwan natin/i })).toBeInTheDocument();

    // Sealed envelope before revealing the final letter
    fireEvent.click(screen.getByRole('button', { name: /Basahin ang sulat ni Chico/i }));
    const envelopeBtn = screen.getByRole('button', { name: /Buksan ang sulat ni Chico para kay Chica/i });
    expect(envelopeBtn).toBeInTheDocument();

    // Unseal the wax-sealed envelope
    fireEvent.click(envelopeBtn);
    expect(screen.getByRole('heading', { name: /Para sa aking Chica/i })).toBeInTheDocument();
    expect(screen.getByText(/HAPPY SPECIAL 11:11, ASAWAAAA KOOOO/i)).toBeInTheDocument();

    // Send a hug back to Chico
    fireEvent.click(screen.getByRole('button', { name: /Magpadala ng yakap kay Chico/i }));
    expect(screen.getByText(/Naramdaman ni Chicooo ang yakap mo/i)).toBeInTheDocument();

    // Loop back to arrival
    fireEvent.click(screen.getByRole('button', { name: /Balikan ang ating tahanan/i }));
    expect(screen.getByRole('heading', { name: /May ilaw na naghihintay sa'yo\./i })).toBeInTheDocument();
  });

  it('supports jumping directly to chapters via the bottom stepper', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /4\. Terrace/i }));
    expect(screen.getByRole('heading', { name: /03 · Sa terrace/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /6\. Sulat/i }));
    expect(screen.getByRole('button', { name: /Buksan ang sulat ni Chico para kay Chica/i })).toBeInTheDocument();
  });
});
