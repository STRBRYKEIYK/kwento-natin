import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import GantsilyoModel, { GANTSILYO_ORBIT } from './GantsilyoModel.jsx';

vi.mock('@google/model-viewer', () => ({ ModelViewerElement: class {} }));

describe('bouquet model', () => {
  it('reports loading and resets the camera after the model loads', async () => {
    const { container } = render(<GantsilyoModel />);
    const model = container.querySelector('model-viewer');
    expect(model).not.toHaveAttribute('src');
    await waitFor(() => expect(model.getAttribute('src')).toContain('/models/gantsilyo.glb'));
    expect(screen.getByRole('button', { name: 'IBALIK ANG TINGIN' })).toBeDisabled();
    fireEvent(model, new CustomEvent('progress', { detail: { totalProgress: 0.45 } }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '45');
    fireEvent(model, new Event('load'));
    model.cameraOrbit = '180deg 80deg 150%';
    fireEvent.click(screen.getByRole('button', { name: 'IBALIK ANG TINGIN' }));
    expect(model.cameraOrbit).toBe(GANTSILYO_ORBIT);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('offers the original photo and retry after a failure, ignoring stale events', async () => {
    const { container } = render(<GantsilyoModel />);
    const original = container.querySelector('model-viewer');
    await waitFor(() => expect(original).toHaveAttribute('src'));
    fireEvent(original, new Event('error'));
    expect(screen.getByRole('alert')).toHaveTextContent('BASAHIN ANG SULAT');
    fireEvent.click(screen.getByRole('button', { name: 'SUBUKAN ULIT' }));
    const retry = container.querySelector('model-viewer');
    expect(retry).not.toBe(original);
    expect(retry.getAttribute('src')).toContain('?retry=1');
    fireEvent(original, new Event('load'));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    fireEvent(retry, new Event('load'));
    expect(screen.getByRole('button', { name: 'IBALIK ANG TINGIN' })).toBeEnabled();
  });
});
