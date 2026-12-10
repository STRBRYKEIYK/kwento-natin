import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import NotFoundPage from './NotFoundPage.jsx';

describe('NotFoundPage', () => {
  it('renders the unwritten story message and a link back to the root library on unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/hindi-pa-ito-nag-eexist']}>
        <Routes>
          <Route path="/" element={<div>Library Home</div>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Ang kwento na ito ay hindi pa nasusulat/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Abangan natin ito/i)).toBeInTheDocument();
    expect(screen.getByText(/Mwuaaaaaaaaaaaa/i)).toBeInTheDocument();

    const homeLink = screen.getByRole('link', { name: /Bumalik sa Library Natin/i });
    expect(homeLink).toHaveAttribute('href', '/');
  });
});
