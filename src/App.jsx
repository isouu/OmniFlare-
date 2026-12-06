import SiteLayout from './components/layout/SiteLayout.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import HomePage from './pages/HomePage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import WorkPage from './pages/WorkPage.jsx'

const pages = {
  '/': HomePage,
  '/about': AboutPage,
  '/services': ServicesPage,
  '/work': WorkPage,
  '/contact': ContactPage,
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const Page = pages[path] ?? NotFoundPage

  return (
    <SiteLayout>
      <Page />
    </SiteLayout>
  )
}

function NotFoundPage() {
  return (
    <>
      <h1>Page not found</h1>
      <p>The requested page does not exist.</p>
      <p>
        <a href="/">Return to the home page</a>
      </p>
    </>
  )
}

export default App
