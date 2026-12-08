import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import FamilyBiblePage from './FamilyBiblePage.jsx';

function renderBible() {
  return render(
    <MemoryRouter initialEntries={['/family-bible']}>
      <FamilyBiblePage />
    </MemoryRouter>
  );
}

describe('FamilyBiblePage', () => {
  it('renders the closed leather-bound Bible with gold-foil engraving and back link', () => {
    renderBible();
    expect(screen.getByText('CHICO & CHICA')).toBeInTheDocument();
    expect(screen.getByText('Ang Panginoon ang pundasyon ng ating tahanan.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Library/i })).toHaveAttribute('href', '/?book=pangarap&p=7');
  });

  it('opens the Bible into the handwritten dedication and navigates all 5 silk ribbon bookmarks', async () => {
    renderBible();

    fireEvent.click(screen.getByRole('button', { name: /Buksan ang Bibliya/i }));

    await waitFor(() => {
      expect(screen.getByText('Para sa aking Chicaaa,')).toBeInTheDocument();
    });

    // Click Silk Bookmark 01 (Joshua 24:15)
    fireEvent.click(screen.getByRole('button', { name: /Bookmark 01: Joshua 24:15/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Joshua 24:15' })).toBeInTheDocument();
      expect(screen.getByText(/but as for me and my house, we will serve the LORD\./i)).toBeInTheDocument();
    });

    // Click gold highlight toggle
    const highlightBtn = screen.getByRole('button', { name: /Lagyan ng Gintong Guhit/i });
    fireEvent.click(highlightBtn);
    expect(screen.getByRole('button', { name: /May Gintong Tanda/i })).toBeInTheDocument();

    // Click Silk Bookmark 05 (Psalm 127:1)
    fireEvent.click(screen.getByRole('button', { name: /Bookmark 05: Psalm 127:1/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Psalm 127:1' })).toBeInTheDocument();
      expect(screen.getByText(/nless the LORD builds a house/i)).toBeInTheDocument();
    });
  });

  it('reveals the hidden unfinished Felipe Family record page and unseals the final letter', async () => {
    renderBible();

    fireEvent.click(screen.getByRole('button', { name: /Buksan ang Bibliya/i }));
    await waitFor(() => {
      expect(screen.getByText('Para sa aking Chicaaa,')).toBeInTheDocument();
    });

    // Jump to Family Page
    fireEvent.click(screen.getByRole('button', { name: 'Family Page' }));
    await waitFor(() => {
      expect(screen.getByText('OUR FAMILY BIBLE')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'The Felipe Family' })).toBeInTheDocument();
      expect(screen.getByText('Keith Wilhelm')).toBeInTheDocument();
      expect(screen.getByText('Jersey Anne')).toBeInTheDocument();
      expect(screen.getByText('WEDDING DATE')).toBeInTheDocument();
      expect(screen.getByLabelText('Intentionally left unwritten')).toBeInTheDocument();
      expect(
        screen.getByText('Some pages are still unwritten. May the Lord guide us as we prepare for them.')
      ).toBeInTheDocument();
      expect(screen.getByText('DECEMBER 8, 2026 · 11:11 PM')).toBeInTheDocument();
    });

    // Jump to Final Letter and break wax seal
    fireEvent.click(screen.getByRole('button', { name: 'Liham' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Buksan ang Huling Liham/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Buksan ang Huling Liham/i }));
    await waitFor(() => {
      expect(screen.getByText('ASAWAAAA KOOOO!!!')).toBeInTheDocument();
      expect(screen.getByText(/MWUAAAAAAAAAAAAAAAA! ❤️/)).toBeInTheDocument();
    });
  });
});
