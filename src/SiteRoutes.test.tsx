import { render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import SiteRoutes from './SiteRoutes';
import routeSlugs from './i18n/routeSlugs.json';

jest.mock('./ZakopanePage', () => () => <h1>Home</h1>);
jest.mock('./components/nearbyTrails/NearbyTrails', () => () => <h1>Trails</h1>);
jest.mock('./components', () => ({
  Contact: () => <h1>Contact</h1>, Reservation: () => <h1>Reservations</h1>,
  ApartmentDetails: () => <h1>Apartment</h1>, ErrorPage: () => <h1>Not found</h1>,
}));

const Location = () => {
  const location = useLocation();
  return <output>{location.pathname + location.search + location.hash}</output>;
};
const renderAt = (url: string) => render(<MemoryRouter initialEntries={[url]}><SiteRoutes /><Location /></MemoryRouter>);

test.each(Object.entries(routeSlugs))('%s legacy apartment links redirect to the matching localized page', (lang, slugs) => {
  const prefix = lang === 'pl' ? '' : `/${lang}`;
  renderAt(`${prefix}/Apartament/3?dateFrom=2026-12-10#details`);
  expect(screen.getByRole('heading')).toHaveTextContent('Apartment');
  expect(screen.getByRole('status')).toHaveTextContent(`${prefix}/${slugs.apartment}/3?dateFrom=2026-12-10#details`);
});

test.each(Object.entries(routeSlugs))('%s localized routes resolve to the correct pages', (lang, slugs) => {
  const prefix = lang === 'pl' ? '' : `/${lang}`;
  for (const [slug, heading] of [[slugs.reservations, 'Reservations'], [slugs.contact, 'Contact'], [slugs.trails, 'Trails']]) {
    const view = renderAt(`${prefix}/${slug}`);
    expect(screen.getByRole('heading')).toHaveTextContent(heading);
    view.unmount();
  }
});

test('encoded Arabic loads without redirect loops and unknown encoded URLs stay on the 404 page', () => {
  const view = renderAt(encodeURI('/ar/شقة/2'));
  expect(screen.getByRole('heading')).toHaveTextContent('Apartment');
  view.unmount();
  renderAt('/en/missing%20page');
  expect(screen.getByRole('heading')).toHaveTextContent('Not found');
});
