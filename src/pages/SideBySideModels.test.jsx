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
});
