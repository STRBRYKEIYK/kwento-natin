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
    fireEvent.click(screen.getByRole('button', { name: /Lagyan ng Gintong Guhit/i }));
    expect(screen.getByRole('button', { name: /May Gintong Guhit/i })).toBeInTheDocument();
    expect(screen.getByText('1 / 5 minarkahan')).toBeInTheDocument();

    // Click Silk Bookmark 05 (Psalm 127:1)
    fireEvent.click(screen.getByRole('button', { name: /Bookmark 05: Psalm 127:1/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Psalm 127:1' })).toBeInTheDocument();
      expect(screen.getByText(/nless the LORD builds a house/i)).toBeInTheDocument();
    });
  });

  it('locks the hidden Family Page and Final Letter until all 5 Gintong Guhit are marked, then unlocks both', async () => {
    renderBible();

    fireEvent.click(screen.getByRole('button', { name: /Buksan ang Bibliya/i }));
    await waitFor(() => {
      expect(screen.getByText('Para sa aking Chicaaa,')).toBeInTheDocument();
    });

    // Family Page is locked before marking all 5 bookmarks
    fireEvent.click(screen.getByRole('button', { name: /Family Page/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Markahan muna ang limang talata ng Gintong Guhit/i })
      ).toBeInTheDocument();
    });

    // Final Letter is also locked
    fireEvent.click(screen.getByRole('button', { name: /^Liham$/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Nakaselyo pa ang Huling Liham/i })).toBeInTheDocument();
    });

    // Mark all 5 bookmarks with Gintong Guhit
    const bookmarkPatterns = [
      /Bookmark 01: Joshua 24:15/i,
      /Bookmark 02: Colossians 3:14/i,
      /Bookmark 03: Ecclesiastes 4:9–12/i,
      /Bookmark 04: Philippians 4:6–7/i,
      /Bookmark 05: Psalm 127:1/i,
    ];

    for (const pattern of bookmarkPatterns) {
      fireEvent.click(screen.getByRole('button', { name: pattern }));
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Lagyan ng Gintong Guhit/i })).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole('button', { name: /Lagyan ng Gintong Guhit/i }));
    }

    // Unlock banner appears once all 5 are marked
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Buksan ang Family Page/i })).toBeInTheDocument();
    });

    // Jump to unlocked Family Page
    fireEvent.click(screen.getByRole('button', { name: /Buksan ang Family Page/i }));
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

    // Jump to unlocked Final Letter and break wax seal
    fireEvent.click(screen.getByRole('button', { name: /^Liham$/i }));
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
