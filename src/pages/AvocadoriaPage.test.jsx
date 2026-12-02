import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import AvocadoriaPage from './AvocadoriaPage.jsx';
import { AVOCADORIA_LETTER, AVOCADORIA_MEMORIES, AVOCADORIA_ORIGINAL_NOTE, AVOCADORIA_CHICA_REPLY, AVOCADORIA_PHOTOS } from './avocadoriaData.js';

function showPage() {
  return render(<MemoryRouter><AvocadoriaPage modelStage={<div>Model unavailable</div>} /></MemoryRouter>);
}

describe('Avocadoria keepsake', () => {
  it('reveals the full original letter after nine distinct memories, preserving progress when folded', () => {
    showPage();
    fireEvent.click(screen.getByRole('button', { name: 'Buksan ang lata' }));
    expect(screen.getByText(`“${AVOCADORIA_ORIGINAL_NOTE}”`)).toBeInTheDocument();
    expect(screen.getByText(`“${AVOCADORIA_CHICA_REPLY}”`)).toBeInTheDocument();
    const memory = AVOCADORIA_MEMORIES[0];
    const first = screen.getByRole('button', { name: name => name.includes(memory.title) });
    fireEvent.click(first);
    fireEvent.click(first);
    fireEvent.click(first);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    fireEvent.click(screen.getByRole('button', { name: 'Itiklop ang papel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Buksan ang lata' }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    for (const item of AVOCADORIA_MEMORIES.slice(1)) {
      fireEvent.click(screen.getByRole('button', { name: name => name.includes(item.title) }));
    }
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '9');
    for (const photo of AVOCADORIA_PHOTOS) expect(screen.getByRole('img', { name: photo.alt })).toBeInTheDocument();
    const heading = screen.getByRole('heading', { name: 'Ang buong liham mula kay CHICOOO' });
    expect(heading).toHaveFocus();
    const letter = heading.closest('article');
    const paragraphs = within(letter).getAllByText((_, node) => node.classList.contains('av-letter-paragraph'));
    expect(paragraphs.map(node => node.textContent).join('\n\n')).toBe(AVOCADORIA_LETTER);
  });

  it('allows direct reading when the model cannot load without marking memories visited', () => {
    showPage();
    fireEvent.click(screen.getByRole('button', { name: 'Diretso sa liham' }));
    expect(screen.getByRole('heading', { name: 'Ang buong liham mula kay CHICOOO' })).toHaveFocus();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByText('Your Chicooo ♡')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Library ni CHICOOO' }).getAttribute('href')).toMatch(/book=regalo&p=\d+/);
  });
});
