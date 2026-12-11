import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { SEED_RECIPES } from './recipeBookData.js';
const api = vi.hoisted(() => ({ save: vi.fn(), add: vi.fn(), upload: vi.fn() }));
vi.mock('./useRecipeBook.js', () => ({ useRecipeBook: () => ({ recipes: SEED_RECIPES, status: 'live', saveRecipe: api.save, addRecipe: api.add, uploadPhoto: api.upload }) }));
import LutongPagmamahalPage from './LutongPagmamahalPage.jsx';
beforeEach(() => { api.save.mockReset().mockResolvedValue(undefined); api.add.mockReset(); api.upload.mockReset(); vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {}); });
function renderPage() { return render(<MemoryRouter><LutongPagmamahalPage /></MemoryRouter>); }
async function openRecipe(user) {
  await user.click(screen.getByRole('button', { name: 'Open The Felipe Family Recipe Book', exact: true }));
  await user.click(await screen.findByRole('button', { name: /01Musubi ni Chica/ }));
  await screen.findByRole('button', { name: /Edit Page/ });
}
it('preserves the complete recipe draft when the shared save fails, then supports retry', async () => {
  const user = userEvent.setup();
  api.save.mockRejectedValueOnce(new Error('Offline test'));
  renderPage();
  await openRecipe(user);
  await user.click(screen.getByRole('button', { name: /Edit Page/ }));
  await waitFor(() => expect(screen.getByLabelText('Pamagat ng Recipe')).toHaveFocus());
  const ingredients = screen.getByLabelText('Mga Sangkap (Ingredients)');
  await user.type(ingredients, 'The real family measurements');
  await user.click(screen.getByRole('button', { name: 'Save to Recipe Book', exact: true }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Offline test');
  expect(ingredients).toHaveValue('The real family measurements');
  await user.click(screen.getByRole('button', { name: 'Subukan Ulit', exact: true }));
  await waitFor(() => expect(screen.queryByLabelText('Mga Sangkap (Ingredients)')).not.toBeInTheDocument());
  expect(api.save).toHaveBeenLastCalledWith('musubi', expect.objectContaining({ ingredients: 'The real family measurements' }));
});
it('renders both supplied videos with native controls, starts music only on request, and pauses it for video', async () => {
  const user = userEvent.setup();
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const { container } = renderPage();
  expect(play).not.toHaveBeenCalled();
  expect(screen.getByRole('link', { name: /Library/ })).toHaveAttribute('href', '/?book=alaala&p=5');
  await openRecipe(user);
  const video = container.querySelector('video');
  expect(video).toHaveAttribute('controls');
  expect(video).toHaveAttribute('playsinline');
  expect(video).toHaveAttribute('preload', 'metadata');
  expect(video.src).toBe(SEED_RECIPES[0].videoUrl);
  await user.click(screen.getByRole('button', { name: 'Play Bawat Daan background music', exact: true }));
  expect(play).toHaveBeenCalledOnce();
  Object.defineProperty(container.querySelector('audio'), 'paused', { configurable: true, value: false });
  fireEvent.play(video);
  expect(pause).toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Next page', exact: true }));
  await waitFor(() => expect(container.querySelector('video')?.src).toBe(SEED_RECIPES[1].videoUrl));
});
