import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import GantsilyoPage from './GantsilyoPage.jsx';
import { GANTSILYO_FLOWERS, GANTSILYO_LETTER, GANTSILYO_MEMORY, GANTSILYO_PHOTO } from './gantsilyoData.js';

function showPage(props = {}) {
  return render(<MemoryRouter><GantsilyoPage {...props} /></MemoryRouter>);
}

function flowerButton(flower) {
  return screen.getByRole('button', { name: name => name.includes(flower.title) });
}

function expectFullLetter() {
  const paragraphs = document.querySelectorAll('.gnt-letter-paragraph');
  expect([...paragraphs].map(p => p.textContent)).toEqual(GANTSILYO_LETTER);
  expect(document.querySelector('#gnt-letter-heading')).toHaveFocus();
}

describe('Gantsilyo keepsake', () => {
  it('counts distinct flowers once, reveals their notes, and opens the complete letter', () => {
    showPage();
    expect(screen.getByRole('status')).toHaveTextContent('0 SA 5');
    const first = flowerButton(GANTSILYO_FLOWERS[0]);
    fireEvent.click(first);
    fireEvent.click(first);
    expect(screen.getByRole('status')).toHaveTextContent('1 SA 5');
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(GANTSILYO_FLOWERS[0].body)).toBeInTheDocument();
    for (const flower of GANTSILYO_FLOWERS.slice(1)) {
      fireEvent.click(flowerButton(flower));
      expect(screen.getByText(flower.body)).toBeInTheDocument();
    }
    expect(screen.getByRole('status')).toHaveTextContent('5 SA 5');
    expectFullLetter();
    expect(screen.getByRole('img', { name: GANTSILYO_PHOTO.alt })).toBeInTheDocument();
    expect(screen.getByText(`“${GANTSILYO_MEMORY.quote}”`)).toBeInTheDocument();
    for (const link of screen.getAllByRole('link', { name: /BUMALIK SA LIBRARY/ })) expect(link).toHaveAttribute('href', '/?book=regalo&p=6');
  });

  it('allows immediate letter reading and keeps flowers usable when the 3D stage is unavailable', () => {
    showPage({ modelStage: <div role="alert">HINDI LUMITAW ANG BOUQUET</div> });
    fireEvent.click(screen.getAllByRole('button', { name: /BASAHIN ANG BUONG SULAT/ })[0]);
    expectFullLetter();
    expect(screen.getByRole('status')).toHaveTextContent('0 SA 5');
    const group = screen.getByRole('group', { name: 'LIMANG CROCHET FLOWERS NA PWEDENG BUKSAN' });
    expect(within(group).getAllByRole('button')).toHaveLength(5);
    fireEvent.click(flowerButton(GANTSILYO_FLOWERS[0]));
    expect(screen.getByRole('status')).toHaveTextContent('1 SA 5');
    expect(screen.getByText(GANTSILYO_FLOWERS[0].body)).toBeInTheDocument();
  });
});
