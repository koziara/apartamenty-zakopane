import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './motion.css';
import SiteRoutes from './SiteRoutes';
import { BackToTop } from './elements';
import { I18nProvider } from './i18n';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      ['sohis-booking']: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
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

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);
