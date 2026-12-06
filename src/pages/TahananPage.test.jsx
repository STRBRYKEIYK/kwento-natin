import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import TahananPage from './TahananPage.jsx';
import { TAHANAN_LETTER, TAHANAN_LAMP_STATES } from './tahananData.js';

function showPage() {
  return render(<MemoryRouter><TahananPage /></MemoryRouter>);
}

function lampStateButton(state) {
  return within(screen.getByRole('group', { name: 'Mga sandali ng gabi' }))
    .getByRole('button', { name: new RegExp(state.label) });
}

function expectCompleteLetter() {
  expect([...document.querySelectorAll('.th-letter-paragraph')].map(p => p.textContent))
    .toEqual(TAHANAN_LETTER);
  for (const paragraph of document.querySelectorAll('.th-letter-paragraph')) expect(paragraph).toBeVisible();
}

describe('Tahanan evening keepsake', () => {
  it('shows the complete letter immediately and preserves access through every lamp state', () => {
    showPage();
    expectCompleteLetter();
    expect(lampStateButton(TAHANAN_LAMP_STATES[2])).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('#th-letter-heading')).not.toHaveFocus();

    for (const state of TAHANAN_LAMP_STATES) {
      fireEvent.click(lampStateButton(state));
      fireEvent.click(lampStateButton(state));
      expect(lampStateButton(state)).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('status')).toHaveTextContent(state.body);
      expectCompleteLetter();
    }
    expect(within(screen.getByRole('group', { name: 'Mga sandali ng gabi' }))
      .getAllByRole('button').filter(button => button.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
  });

  it('cycles the lamp with keyboard activation while keeping focus on the control', async () => {
    const user = userEvent.setup();
    showPage();
    const lamp = screen.getByRole('button', { name: 'Palitan ang liwanag' });
    lamp.focus();
    for (const state of TAHANAN_LAMP_STATES) {
      await user.keyboard('{Enter}');
      expect(lampStateButton(state)).toHaveAttribute('aria-pressed', 'true');
      expect(lamp).toHaveFocus();
    }
    await user.keyboard(' ');
    expect(lampStateButton(TAHANAN_LAMP_STATES[0])).toHaveAttribute('aria-pressed', 'true');
  });

  it('takes the reader directly to the letter and back to its place in the library', () => {
    showPage();
    fireEvent.click(screen.getAllByRole('link', { name: /Basahin ang liham/i })[0]);
    expect(document.querySelector('#th-letter-heading')).toHaveFocus();
    const backLinks = screen.getAllByRole('link', { name: /library/i });
    expect(backLinks.length).toBeGreaterThan(0);
    for (const link of backLinks) expect(link).toHaveAttribute('href', '/?book=lambing&p=9');
  });

  it('restores the previous page appearance and title when leaving the keepsake', () => {
    document.title = 'Library ni Chico para kay Chica';
    const oldBodyStyle = document.body.getAttribute('style');
    const oldHtmlStyle = document.documentElement.getAttribute('style');
    const theme = document.createElement('meta');
    theme.name = 'theme-color';
    theme.content = '#eeeeee';
    document.head.append(theme);
    document.body.style.margin = '6px';
    document.body.style.backgroundColor = '#eeeeee';
    document.documentElement.style.backgroundColor = '#ffffff';
    const { unmount } = showPage();
    try {
      expect(document.title).toMatch(/TAHANAN/i);
      expect(document.body.style.margin).toBe('0px');
      expect(theme.content).toBe('#120e0b');
      unmount();
      expect(document.title).toBe('Library ni Chico para kay Chica');
      expect(document.body.style.margin).toBe('6px');
      expect(document.body.style.backgroundColor).toBe('rgb(238, 238, 238)');
      expect(document.documentElement.style.backgroundColor).toBe('rgb(255, 255, 255)');
      expect(theme.content).toBe('#eeeeee');
    } finally {
      unmount();
      theme.remove();
      if (oldBodyStyle === null) document.body.removeAttribute('style');
      else document.body.setAttribute('style', oldBodyStyle);
      if (oldHtmlStyle === null) document.documentElement.removeAttribute('style');
      else document.documentElement.setAttribute('style', oldHtmlStyle);
    }
  });
});
