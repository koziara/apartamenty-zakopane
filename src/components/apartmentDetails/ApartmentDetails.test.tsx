import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { I18nProvider } from '../../i18n';
import ApartmentDetails from './ApartmentDetails';

beforeEach(() => {
  window.scrollTo = jest.fn();
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia = jest.fn().mockImplementation(() => ({
    matches: false,
    addListener() {},
    removeListener() {},
  }));
});

test('gallery labels are translated on load and update after changing language', () => {
  render(
    <MemoryRouter initialEntries={['/de/ferienwohnung/1']}>
      <I18nProvider>
        <Routes><Route path='/:lang/:apartmentSlug/:id' element={<ApartmentDetails />} /></Routes>
      </I18nProvider>
    </MemoryRouter>
  );
  expect(screen.getByRole('navigation', { name: 'Fotonavigation' })).toBeInTheDocument();
  expect(document.querySelector('[aria-label^="Go to Slide "]')).toBeNull();
  const firstPhoto = document.querySelector('[data-gallery-photo="1"]');
  expect(firstPhoto).toHaveAttribute('aria-label', 'Foto 1 von 7');
  fireEvent.click(screen.getByRole('button', { name: 'Sprache: Deutsch' }));
  fireEvent.click(screen.getByRole('link', { name: 'English' }));
  expect(screen.getByRole('navigation', { name: 'Photo navigation' })).toBeInTheDocument();
  expect(firstPhoto).toHaveAttribute('aria-label', 'Photo 1 of 7');
  expect(document.querySelector('[aria-label^="Go to Slide "]')).toBeNull();
});

test('links to the other visible apartments, but not to itself', () => {
  render(
    <MemoryRouter initialEntries={['/de/ferienwohnung/1']}>
      <I18nProvider>
        <Routes><Route path='/:lang/:apartmentSlug/:id' element={<ApartmentDetails />} /></Routes>
      </I18nProvider>
    </MemoryRouter>
  );
  expect(Array.from(document.querySelectorAll('.apartment-links a'), link => link.getAttribute('href')))
    .toEqual([2, 3, 4, 5, 6].map(id => `/de/ferienwohnung/${id}`));
});

test('an apartment marked "visible": false is not served', () => {
  render(
    <MemoryRouter initialEntries={['/de/ferienwohnung/7']}>
      <I18nProvider>
        <Routes><Route path='/:lang/:apartmentSlug/:id' element={<ApartmentDetails />} /></Routes>
      </I18nProvider>
    </MemoryRouter>
  );
  expect(screen.queryByRole('heading', { name: 'Apartment Fuchsia' })).toBeNull();
});

test('shows the crossed-out price, the discount badge and the saving next to the direct price', () => {
  render(
    <MemoryRouter initialEntries={['/de/ferienwohnung/1']}>
      <I18nProvider>
        <Routes><Route path='/:lang/:apartmentSlug/:id' element={<ApartmentDetails />} /></Routes>
      </I18nProvider>
    </MemoryRouter>
  );
  expect(document.querySelector('.apartment-promo s')).toHaveTextContent('468 zł');
  expect(screen.getByText('−19%')).toBeInTheDocument();
  expect(document.querySelector('.apartment-summary__price strong')).toHaveTextContent('379 zł');
  expect(document.querySelector('.apartment-promo__saving')).toHaveTextContent('Bei einer Direktbuchung sparen Sie 89 zł pro Nacht.');
});
