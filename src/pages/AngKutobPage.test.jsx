import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import AngKutobPage from './AngKutobPage.jsx';

const content = {
  title: 'Private fixture title', subtitle: 'Private fixture subtitle', date: 'PRIVATE DATE', intro: ['Private opening'],
  labels: { story: 'Story', evidence: 'Screenshots', letters: 'Letters', directRead: 'Read both letters', openLetter: 'Open letter', closeLetter: 'Fold letter', lock: 'Lock now' },
  chapters: [{ id: 'first', title: 'Private chapter', paragraphs: ['Private story'] }],
  centerpiece: { quote: 'Private quote', attribution: 'Private source', paragraphs: ['Private reflection'] },
  evidence: [1, 2, 3].map(i => ({ id: `image${i}`, src: `/date/api/keepsake/angkutob/image/image${i}`, caption: `Private screenshot ${i}` })),
  letters: [{ id: 'one', title: 'First private letter', paragraphs: ['Dear one', 'First complete paragraph', 'A final paragraph', 'With love', 'Writer'] }, { id: 'two', title: 'Second private letter', paragraphs: ['Dear two', 'Second complete paragraph', 'Another final paragraph', 'With love', 'Writer two'] }],
  closing: { quote: 'Private closing', paragraphs: ['Private signoff'] },
};
const show = props => render(<MemoryRouter><AngKutobPage {...props} /></MemoryRouter>);
describe('private keepsake design', () => {
  it('keeps private story and image requests out of the locked DOM; retains rejected code', async () => {
    const onUnlock = vi.fn();
    const page = show({ onUnlock });
    expect(screen.getByRole('heading', { name: 'PARA SA ATIN' })).toBeInTheDocument();
    expect(page.container.textContent).not.toContain(content.title);
    expect(page.container.querySelector('img')).toBeNull();
    const input = screen.getByLabelText('PRIBADONG CODE');
    expect(input).toHaveAttribute('type', 'password');
    fireEvent.change(input, { target: { value: 'test-only-code-12345' } });
    fireEvent.click(screen.getByRole('button', { name: 'BUKSAN', exact: true }));
    expect(onUnlock).toHaveBeenCalledWith('test-only-code-12345');
    expect(input).toHaveValue('test-only-code-12345');
  });
  it('allows immediate reading of both complete letters and folding each independently', () => {
    show({ content });
    expect(screen.queryByText('First complete paragraph')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Read both letters' }));
    for (const letter of content.letters) {
      const region = screen.getByRole('region', { name: letter.title });
      expect(within(region).getAllByText((_, node) => node.classList.contains('ak-letter-paragraph')).map(n => n.textContent)).toEqual(letter.paragraphs);
    }
    fireEvent.click(screen.getAllByRole('button', { name: 'Fold letter' })[0]);
    expect(screen.queryByText('First complete paragraph')).not.toBeInTheDocument();
    expect(screen.getByText('Second complete paragraph')).toBeInTheDocument();
  });
  it('opens genuine protected screenshots with keyboard browsing, Escape and restored focus', () => {
    show({ content });
    const trigger = screen.getByRole('button', { name: 'Private screenshot 1' });
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', content.evidence[0].src);
    expect(within(dialog).getByRole('button', { name: 'Isara' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', content.evidence[1].src);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
  it('removes private content and open dialogs when the parent locks', () => {
    const onLock = vi.fn(), page = show({ content, onLock });
    fireEvent.click(screen.getAllByRole('button', { name: 'Lock now' })[0]);
    expect(onLock).toHaveBeenCalledOnce();
    page.rerender(<MemoryRouter><AngKutobPage content={null} /></MemoryRouter>);
    expect(screen.queryByText(content.title)).not.toBeInTheDocument();
    expect(page.container.querySelector('img')).toBeNull();
    expect(screen.getByLabelText('PRIBADONG CODE')).toHaveFocus();
  });
});
