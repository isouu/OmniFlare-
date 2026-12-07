import SiteLayout from './components/layout/SiteLayout.jsx';
import { AppProvider, useApp } from './context/AppContext.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';

function RouteView() {
  const { path } = useApp();

  if (path === '/admin' || path === '/admin/') {
    window.location.replace('/admin/index.html');
    return null;
  }
  if (path === '/admin/login') {
    window.location.replace('/admin/login.html');
    return null;
  }

  if (path === '/') return <HomePage />;
  if (path === '/services') return <ServicesPage />;
  if (path === '/projects' || path === '/work') return <ProjectsPage />;
  if (path === '/about') return <AboutPage />;
  if (path === '/contact') return <ContactPage />;

  return <NotFoundPage />;
}

export function App() {
  return (
    <AppProvider>
      <SiteLayout>
        <RouteView />
      </SiteLayout>
    </AppProvider>
  );
}

export default App;
