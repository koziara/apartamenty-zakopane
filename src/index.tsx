import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './motion.css';
import SiteRoutes, { preloadAllPages, preloadPage } from './SiteRoutes';
import { BackToTop } from './elements';
import whenIdle from './elements/whenIdle';
import { I18nProvider, loadLanguage } from './i18n';
import { languageFromPath } from './i18n/routing';
import type { Lang } from './i18n';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      ['sohis-booking']: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { sort?: 'category' | 'asc' | 'desc' }, HTMLElement>;
    }
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <SiteRoutes />
        <BackToTop />
      </I18nProvider>
    </BrowserRouter>
  );
}

const container = document.getElementById('root') as HTMLElement;

// the page, its language and its texts must all be here before React starts, or the visible pre-rendered page would be swapped out
const ready = Promise.all([loadLanguage(languageFromPath(window.location.pathname) as Lang), preloadPage(window.location.pathname)]).catch(() => undefined);

ready.then(() => {
  // the pre-rendered page is kept and only made interactive, so the intro never plays a second time
  if (container.hasChildNodes()) hydrateRoot(container, <App />);
  else createRoot(container).render(<App />);

  // once the browser is idle the other pages are fetched, so moving around the site feels instant
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!connection?.saveData) whenIdle(() => { preloadAllPages(); });
});
