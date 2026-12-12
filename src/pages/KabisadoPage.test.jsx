import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import KabisadoPage from './KabisadoPage.jsx';

describe('KabisadoPage', () => {
  let playSpy;
  let pauseSpy;

  beforeEach(() => {
    playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  it('renders the prologue contact name and verified Dec 12 quotes without autoplaying audio', () => {
    render(
      <MemoryRouter initialEntries={['/kabisado/']}>
        <KabisadoPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('CHICOOO NA MAHAL NA MAHAL KOOOO')).toBeInTheDocument();
    expect(screen.getByText(/EVEN LITTLE DETAILS ASAWAAAA KOOO MALAKING IMPACT SAAKIN YANNNNN/i)).toBeInTheDocument();
    expect(screen.getByText(/MAHAL NA MAHAL NAMAN TALAGA KITAAAA NOOOOOO/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /KABISADO/i })).toBeInTheDocument();
    expect(playSpy).not.toHaveBeenCalled();
  });

  it('supports silent reading mode, manual navigation through all 7 scenes, and interactive details', async () => {
    render(
      <MemoryRouter initialEntries={['/kabisado/']}>
        <KabisadoPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Basahin nang tahimik/i }));
    expect(await screen.findByRole('heading', { name: /Sa Pangalan Pa Lang/i })).toBeInTheDocument();
    expect(playSpy).not.toHaveBeenCalled();

    // Jump to Scene 03 (Panlasa) and switch between tasted memories and dishes she wants to cook
    fireEvent.click(screen.getByRole('tab', { name: /03 — Sa Bawat Panlasa/i }));
    expect(await screen.findByRole('heading', { name: /Sa Bawat Panlasa/i })).toBeInTheDocument();
    expect(screen.getByText(/Musubi ni Chica/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Mga Gusto Mong Lutuin/i }));
    expect(await screen.findByText(/IKAW SA MGA ULAM AKO SA MGA DESSERTS/i)).toBeInTheDocument();
    expect(screen.getByText(/BUKO PANDACAN/i)).toBeInTheDocument();

    // Jump to Scene 04 (Oras) and select 2:22
    fireEvent.click(screen.getByRole('tab', { name: /04 — Sa Bawat Oras/i }));
    expect(await screen.findByRole('heading', { name: /Sa Bawat Oras/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2:22' }));
    expect(await screen.findByText(/SOBRANG NATUTUWA AKO AT NA E-EXCITE SA MGA TATAHAKIN NATIN/i)).toBeInTheDocument();

    // Jump to Scene 07 (Pagkilala) and open the Final Love Letter
    fireEvent.click(screen.getByRole('tab', { name: /07 — Sa Bawat Pagkilala/i }));
    expect(await screen.findByRole('heading', { name: /Sa Bawat Pagkilala/i })).toBeInTheDocument();
    expect(screen.getByText(/KABISADO MAN ANG ILANG DETALYE/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Basahin ang Liham/i }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole('heading', { name: /KABISADO — PARA SA AKING JERSEY ANNE/i })).toBeInTheDocument();
    expect(within(dialog).getByText(/ANG IYONG CHICOOO NA MAHAL NA MAHAL KA\./i)).toBeInTheDocument();

    // Replay resets to prologue
    fireEvent.click(within(dialog).getByRole('button', { name: /Ulitin mula sa simula/i }));
    expect(await screen.findByRole('button', { name: /Simulan kasama ang musika/i })).toBeInTheDocument();
    expect(pauseSpy).toHaveBeenCalled();
  });

  it('initiates audio playback only when the user clicks Start with music and renders the 4:12 PM video keepsake', async () => {
    render(
      <MemoryRouter initialEntries={['/kabisado/']}>
        <KabisadoPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Simulan kasama ang musika/i }));
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('heading', { name: /Sa Pangalan Pa Lang/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Panoorin ang video: Ang sandaling napansin ko/i })).toBeInTheDocument();
  });
});
