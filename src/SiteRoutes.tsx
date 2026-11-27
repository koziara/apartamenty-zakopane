import { ComponentType, lazy, Suspense, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ZakopanePage from './ZakopanePage';
import ErrorPage from './components/errorPage/ErrorPage';
import { guideKeys } from './components/guides/guides';
import { languageFromPath, localizePath, routeSlugs, decodeSegment, legacySlugs } from './i18n/routing';

// Only the home page ships with the first download; every other page is fetched on demand and warmed up once the browser is idle.
const loaders = {
  reservations: () => import('./components/reservation/Reservation'),
  apartment: () => import('./components/apartmentDetails/ApartmentDetails'),
  contact: () => import('./components/contact/Contact'),
  trails: () => import('./components/nearbyTrails/NearbyTrails'),
  guide: () => import('./components/guides/GuidePage'),
};
type PageName = keyof typeof loaders;

const lazyPages = Object.fromEntries(Object.entries(loaders).map(([name, load]) => [name, lazy(load as () => Promise<{ default: ComponentType<any> }>)])) as unknown as Record<PageName, ComponentType<any>>;
const ready: Partial<Record<PageName, ComponentType<any>>> = {};

// A page that was preloaded renders immediately, so hydration never meets a <Suspense> (the pre-rendered HTML has no markers for it).
// Which of the two is used is decided once per mounted page, so it can never remount while someone is reading it.
const Page = ({ name, ...props }: { name: PageName } & Record<string, unknown>) => {
  const preloaded = useRef<ComponentType<any> | null | undefined>(undefined);
  if (preloaded.current === undefined) preloaded.current = ready[name] ?? null;
  if (preloaded.current) {
    const Component = preloaded.current;
    return <Component {...props} />;
  }
  const Lazy = lazyPages[name];
  return <Suspense fallback={null}><Lazy {...props} /></Suspense>;
};

export const preloadPageByName = (name: PageName) => loaders[name]().then(module => { ready[name] = module.default as ComponentType<any>; });

// which page a URL shows, in any language and also for legacy slugs (same parsing as localizePath)
const pageForPath = (pathname: string): PageName | undefined => {
  const parts = pathname.split('/').slice(1);
  if (Object.prototype.hasOwnProperty.call(routeSlugs, parts[0])) parts.shift();
  const segment = decodeSegment(parts[0] || '').toLowerCase();
  const slugs = routeSlugs[languageFromPath(pathname) as keyof typeof routeSlugs] as Record<string, string>;
  const key = Object.keys(slugs).find(k => slugs[k].toLowerCase() === segment || legacySlugs[k as keyof typeof legacySlugs]?.toLowerCase() === segment);
  if (!key) return undefined;
  return (guideKeys as string[]).includes(key) ? 'guide' : key in loaders ? key as PageName : undefined;
};

export const preloadPage = (pathname: string) => {
  const name = pageForPath(pathname);
  return name ? preloadPageByName(name) : Promise.resolve();
};

export const preloadAllPages = () => Promise.all((Object.keys(loaders) as PageName[]).map(preloadPageByName));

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
        <Route path={slugs.reservations} element={<Page key='reservations' name='reservations' />} />
        <Route path={`${slugs.apartment}/:id`} element={<Page key='apartment' name='apartment' />} />
        <Route path={slugs.contact} element={<Page key='contact' name='contact' />} />
        <Route path={slugs.trails} element={<Page key='trails' name='trails' />} />
        {guideKeys.map(key => <Route key={key} path={slugs[key]} element={<Page key={key} name='guide' guide={key} />} />)}
      </Route>
    ))}
    <Route path="*" element={<ErrorPage />} />
  </Routes>;
}
