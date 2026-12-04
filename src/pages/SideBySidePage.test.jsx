import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import SideBySidePage from './SideBySidePage';
import { SIDE_BY_SIDE_LETTER, SIDE_BY_SIDE_PHOTOS, SIDE_BY_SIDE_WISH } from './sideBySideData';

function openPage() {
  return render(<MemoryRouter><SideBySidePage modelStage={({ together }) => <div data-testid="model-state">{together ? 'TOGETHER' : 'APART'}</div>} /></MemoryRouter>);
}

describe('Someday, Side by Side', () => {
  it('reunites both plushies, reveals Chica’s wish and opens the full original letter', async () => {
    openPage();
    expect(screen.getByTestId('model-state')).toHaveTextContent('APART');
    expect(screen.queryByRole('heading', { name: 'HAPPY THREE MONTHS OF CHICOBARA' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'PAGTABIHIN SILA SA IISANG KWARTO' }));
    expect(screen.getByTestId('model-state')).toHaveTextContent('TOGETHER');
    expect(screen.getByRole('heading', { name: 'MAGKAHARAP AT MAGKATABI NA SILANG DALAWA' })).toBeInTheDocument();
    expect(screen.getAllByText(`“${SIDE_BY_SIDE_WISH}”`).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'BASAHIN ANG BUONG LIHAM' }));
    const heading = screen.getByRole('heading', { name: 'HAPPY THREE MONTHS OF CHICOBARA' });
    await waitFor(() => expect(heading).toHaveFocus());
    const article = heading.closest('article');
    for (const paragraph of SIDE_BY_SIDE_LETTER) expect(article.textContent).toContain(paragraph);
    fireEvent.click(screen.getByRole('button', { name: 'ITIKLOP MUNA ANG LIHAM' }));
    expect(heading).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'BASAHIN ANG BUONG LIHAM' })).toHaveFocus());
    fireEvent.click(screen.getByRole('button', { name: 'PAGHIWALAYIN MUNA ULIT' }));
    expect(screen.getByTestId('model-state')).toHaveTextContent('APART');
    expect(screen.getByRole('button', { name: 'PAGTABIHIN SILA SA IISANG KWARTO' })).toBeInTheDocument();
  });

  it('keeps all actual photographs available before the reunion and links to the right library page', () => {
    openPage();
    for (const photo of SIDE_BY_SIDE_PHOTOS) expect(screen.getByAltText(photo.alt)).toHaveAttribute('src', expect.stringContaining('firebasestorage.googleapis.com'));
    expect(screen.getAllByRole('link', { name: 'FULL SIZE' })).toHaveLength(4);
    for (const link of screen.getAllByRole('link', { name: 'BALIK SA LIBRARY' })) expect(link).toHaveAttribute('href', '/?book=pangarap&p=6');
  });
});
