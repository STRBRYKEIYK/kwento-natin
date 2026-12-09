import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockRemove = vi.fn();

vi.mock('./unfinishedListStore.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    subscribeUnfinishedList: ({ onEntries, onStatus }) => {
      onEntries?.(actual.defaultEntries());
      onStatus?.('live');
      return () => {};
    },
    createUnfinishedEntry: (...args) => mockCreate(...args),
    updateUnfinishedEntry: (...args) => mockUpdate(...args),
    removeUnfinishedEntry: (...args) => mockRemove(...args),
    uploadMemoryPhoto: vi.fn().mockResolvedValue('https://example.test/photo.jpg'),
  };
});

import UnfinishedListPage from './UnfinishedListPage.jsx';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/unfinished-list']}>
      <UnfinishedListPage />
    </MemoryRouter>
  );
}

describe('UnfinishedListPage', () => {
  beforeEach(() => {
    localStorage.clear();
    mockCreate.mockReset();
    mockUpdate.mockReset().mockResolvedValue({});
    mockRemove.mockReset().mockResolvedValue({});
  });

  it('shows the embossed closed notebook cover and muted audio by default', () => {
    renderPage();

    expect(screen.getByText('CHICO & CHICA')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The Unfinished List' })).toBeInTheDocument();
    expect(screen.getByText('There is still so much life to discover together.')).toBeInTheDocument();
    expect(screen.getByText('EST. AUGUST 6, 2026')).toBeInTheDocument();
    expect(screen.getByText('Special 11:11 · December 9, 2026')).toBeInTheDocument();

    const audioBtn = screen.getByRole('button', { name: /Buksan ang ambient audio/i });
    expect(audioBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('opens the notebook, displays authentic opening quotes, Where It Began provenance, and the dedication letter', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: /Buksan ang Notebook/i }));

    // Opening spread
    expect(await screen.findByText('0/16 completed')).toBeInTheDocument();
    expect(await screen.findByText(/Gagawin ko listahan niyan, to-do list natin/i)).toBeInTheDocument();
    expect(screen.getByText(/LAHAT NG PLANO NANG MAGKASAMA/i)).toBeInTheDocument();

    // Navigate to Little Adventures and reveal Where It Began
    const [advTab] = screen.getAllByRole('button', { name: /01\s*Little Adventures/i });
    await user.click(advTab);
    expect(await screen.findByText(/Have a picnic surrounded by greenery/i)).toBeInTheDocument();

    const whereButtons = screen.getAllByRole('button', { name: /Where it began/i });
    await user.click(whereButtons[0]);
    expect(await screen.findByText(/Video Call · 27:18/i)).toBeInTheDocument();
    expect(screen.getByText(/Doon tayo sa ano, greens/i)).toBeInTheDocument();

    // Navigate to Dedication Letter
    const [letterTab] = screen.getAllByRole('button', { name: /11:11\s*Liham/i });
    await user.click(letterTab);
    expect(await screen.findByText('ASAWAAAA KOOOO!!!')).toBeInTheDocument();
    expect(screen.getByText(/JERSEY ANNE/i)).toBeInTheDocument();
    expect(screen.getByText(/HAPPY SPECIAL 11:11!/i)).toBeInTheDocument();
  });

  it('lets Chica or Chico add a new entry and advance stages to Alaala', async () => {
    const user = userEvent.setup();
    mockCreate.mockImplementation(async ({ chapterId, title, addedBy, order }) => ({
      id: 'entry-new-1',
      chapterId,
      title,
      description: '',
      stage: 'pangarap',
      origin: 'new',
      addedBy,
      updatedBy: addedBy,
      speaker: addedBy === 'chica' ? 'Chica' : 'Chico',
      sourceDate: '',
      sourceRef: 'Added directly in The Unfinished List',
      sourceQuote: '',
      relatedRegalo: null,
      order,
      memoryDate: '',
      memoryNote: '',
      photoUrl: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }));

    renderPage();
    await user.click(screen.getByRole('button', { name: /Buksan ang Notebook/i }));
    const [ordinaryTab] = await screen.findAllByRole('button', { name: /04\s*Ordinary Days Together/i });
    await user.click(ordinaryTab);

    // Add a new experience as Chica (default)
    const input = await screen.findByPlaceholderText(/A new experience to add together/i);
    await user.type(input, 'Watch a rainy movie marathon with warm soup');
    await user.click(screen.getByRole('button', { name: /^Add$/i }));

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          chapterId: 'ordinary',
          title: 'Watch a rainy movie marathon with warm soup',
          addedBy: 'chica',
        })
      );
    });
    expect(screen.getByText('Watch a rainy movie marathon with warm soup')).toBeInTheDocument();
    expect(screen.getByText('0/17 completed')).toBeInTheDocument();

    // Cycle stage twice: pangarap -> plano -> alaala
    const stageBtn = screen.getByRole('button', {
      name: /Watch a rainy movie marathon with warm soup — Pangarap/i,
    });
    await user.click(stageBtn);
    await user.click(
      screen.getByRole('button', {
        name: /Watch a rainy movie marathon with warm soup — Plano/i,
      })
    );

    expect(screen.getByText('1/17 completed')).toBeInTheDocument();
    expect(mockUpdate).toHaveBeenCalledWith(
      'entry-new-1',
      expect.objectContaining({ stage: 'alaala' })
    );
  });
});
