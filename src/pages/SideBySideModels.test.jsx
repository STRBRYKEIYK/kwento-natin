import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SideBySideModels from './SideBySideModels';

vi.mock('@google/model-viewer', () => ({}));

describe('matching plush model viewers', () => {
  it('keeps retry and failure independent, while reunion changes their position state', async () => {
    const { container, rerender } = render(<SideBySideModels together={false} />);
    const [first, second] = container.querySelectorAll('model-viewer');
    fireEvent(first, new Event('load'));
    fireEvent(second, new Event('error'));
    expect(first.closest('.sbs-model-unit')).toHaveClass('is-loaded');
    expect(second.closest('.sbs-model-unit')).toHaveClass('is-failed');
    fireEvent.click(screen.getByRole('button', { name: 'SUBUKAN ULIT SI CHICABARA' }));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    const replaced = container.querySelectorAll('model-viewer')[1];
    expect(replaced).not.toBe(second);
    fireEvent(replaced, new Event('load'));
    rerender(<SideBySideModels together />);
    expect(container.querySelector('.sbs-model-pair')).toHaveClass('is-together');
    expect(container.querySelectorAll('.sbs-model-unit.is-loaded')).toHaveLength(2);
  });

  it('turns both inward from their current views and restores those views on replay', () => {
    const { container, rerender } = render(<SideBySideModels together={false} />);
    const [left, right] = container.querySelectorAll('model-viewer');
    const leftOrbit = { theta: 5.4, phi: 0.9, radius: 2.8 };
    const rightOrbit = { theta: -4.7, phi: 2, radius: 2.8 };
    left.getCameraOrbit = vi.fn(() => leftOrbit);
    right.getCameraOrbit = vi.fn(() => rightOrbit);
    left.jumpCameraToGoal = vi.fn();
    right.jumpCameraToGoal = vi.fn();
    fireEvent(left, new Event('load'));
    fireEvent(right, new Event('load'));
    rerender(<SideBySideModels together />);
    expect(left.cameraOrbit).toBe('-90deg 78deg 2.8m');
    expect(right.cameraOrbit).toBe('90deg 78deg 2.8m');
    expect(left.jumpCameraToGoal).not.toHaveBeenCalled();
    expect(right.jumpCameraToGoal).not.toHaveBeenCalled();
    rerender(<SideBySideModels together={false} />);
    expect(left.cameraOrbit).toBe('5.4rad 0.9rad 2.8m');
    expect(right.cameraOrbit).toBe('-4.7rad 2rad 2.8m');
  });

  it('applies the facing pose to a late-loading plush without blocking the reunion', () => {
    const { container, rerender } = render(<SideBySideModels together={false} />);
    rerender(<SideBySideModels together />);
    const [left, right] = container.querySelectorAll('model-viewer');
    fireEvent(left, new Event('load'));
    expect(left.cameraOrbit).toBe('-90deg 78deg 2.8m');
    fireEvent(right, new Event('load'));
    expect(right.cameraOrbit).toBe('90deg 78deg 2.8m');
  });

  it('honors reduced motion with an immediate facing pose', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true });
    const { container, rerender } = render(<SideBySideModels together={false} />);
    const left = container.querySelector('model-viewer');
    left.jumpCameraToGoal = vi.fn();
    fireEvent(left, new Event('load'));
    rerender(<SideBySideModels together />);
    expect(left.interpolationDecay).toBe(0);
    await waitFor(() => expect(left.jumpCameraToGoal).toHaveBeenCalledOnce());
  });
});
