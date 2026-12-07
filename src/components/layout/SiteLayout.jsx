import { useApp } from '../../context/AppContext.jsx';
import ScrollToTopButton from '../ui/ScrollToTopButton.jsx';
import ToastContainer from '../ui/ToastContainer.jsx';
import SiteFooter from './SiteFooter.jsx';
import SiteHeader from './SiteHeader.jsx';

export function SiteLayout({ children }) {
  const { path } = useApp();

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <main key={path} className={`${path === '/' ? '' : 'page-enter '}relative z-10 flex-1`}>
        {children}
      </main>
      <SiteFooter />
      <ScrollToTopButton />
      <ToastContainer />
    </div>
  );
}

export default SiteLayout;
