import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ZakopanePage from './ZakopanePage';
import NearbyTrails from './components/nearbyTrails/NearbyTrails';
import { ErrorPage, ApartmentDetails, Contact, Reservation } from './components';
import { languageFromPath, localizePath, routeSlugs, decodeSegment } from './i18n/routing';

export default function SiteRoutes() {
  const { pathname, search, hash } = useLocation();
  const canonical = localizePath(pathname, languageFromPath(pathname));
  if (decodeSegment(pathname) !== decodeSegment(canonical)) {
    return <Navigate replace to={canonical + search + hash} />;
  }
  return <Routes>
    {Object.entries(routeSlugs).map(([lang, slugs]) => (
      <Route key={lang} path={lang === 'pl' ? '/' : `/${lang}`}>
        <Route index element={<ZakopanePage />} />
        <Route path={slugs.reservations} element={<Reservation />} />
        <Route path={`${slugs.apartment}/:id`} element={<ApartmentDetails />} />
        <Route path={slugs.contact} element={<Contact />} />
        <Route path={slugs.trails} element={<NearbyTrails />} />
      </Route>
    ))}
    <Route path="*" element={<ErrorPage />} />
  </Routes>;
}
