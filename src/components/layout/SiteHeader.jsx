import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import Button from '../ui/Button.jsx';
import LanguageSwitcher from '../ui/LanguageSwitcher.jsx';
import Link from '../ui/Link.jsx';
import LogoWordmark from '../ui/LogoWordmark.jsx';

export function SiteHeader() {
  const { path, activeSection, theme, toggleTheme, t } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Max 5 nav links + CTA button + language & theme controls
  const navLinks = [
    { href: path === '/' ? '/#hero' : '/', sectionId: 'hero', route: '/', label: t.nav.home },
    { href: path === '/' ? '/#services' : '/services', sectionId: 'services', route: '/services', label: t.nav.services },
    { href: path === '/' ? '/#projects' : '/projects', sectionId: 'projects', route: '/projects', label: t.nav.projects },
    { href: '/#faq', sectionId: 'faq', route: '/#faq', label: t.nav.faq },
    { href: path === '/' ? '/#contact' : '/contact', sectionId: 'contact', route: '/contact', label: t.nav.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isLinkActive = (item) => {
    if (path === '/') {
      return activeSection === item.sectionId;
    }
    if (item.route === '/projects') {
      return path === '/projects' || path === '/work';
    }
    if (item.route.includes('#')) {
      return false;
    }
    return path === item.route;
  };

  const themeAriaLabel = theme === 'dark' ? t.nav.themeToLight : t.nav.themeToDark;

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6 lg:px-8">
      <div
        className={`mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-[16px] border px-4 sm:px-6 transition-all duration-300 backdrop-blur-xl ${
          scrolled
            ? 'border-slate-200 bg-white/90 shadow-[0_12px_32px_rgba(15,23,42,0.08)] dark:border-white/15 dark:bg-[#0D131F]/88 dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
            : 'border-slate-200/80 bg-white/75 dark:border-white/10 dark:bg-[#0D131F]/70'
        }`}
      >
        {/* Left: Symbol + Wordmark */}
        <Link
          to="/"
          aria-label={t.nav.homeAria}
          onClick={() => setMobileOpen(false)}
          className="logo-link inline-flex items-center whitespace-nowrap shrink-0"
        >
          <div className="block sm:hidden">
            <LogoWordmark size={28} textClass="text-base" />
          </div>
          <div className="hidden sm:block">
            <LogoWordmark size={34} textClass="text-lg" />
          </div>
        </Link>

        {/* Center: 5 Navigation Links with Scroll Spy */}
        <nav aria-label={t.nav.mainNavAria} className="hidden lg:flex items-center gap-6">
          {navLinks.map((item) => {
            const active = isLinkActive(item);
            return (
              <Link
                key={item.sectionId}
                to={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active
                    ? 'text-slate-900 dark:text-[#F8FAFC]'
                    : 'text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0.5 left-0 h-[2px] rounded-full bg-blue-600 dark:bg-[#38BDF8] transition-transform duration-300 ltr:origin-left rtl:origin-right ${
                    active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Theme Toggle + Language Switcher + CTA + Mobile Hamburger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeAriaLabel}
            title={themeAriaLabel}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 dark:border-white/15 bg-transparent text-slate-700 dark:text-[#F8FAFC] hover:border-blue-600/60 hover:text-blue-700 dark:hover:border-[#38BDF8]/60 dark:hover:text-[#38BDF8] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun size={15} strokeWidth={1.75} className="text-[#38BDF8]" aria-hidden="true" />
            ) : (
              <Moon size={15} strokeWidth={1.75} className="text-blue-700" aria-hidden="true" />
            )}
          </button>

          <LanguageSwitcher />

          <div className="hidden md:block">
            <Button
              variant="primary"
              to={path === '/' ? '/#contact' : '/contact'}
              className="!min-h-[40px] !px-4 !text-sm"
            >
              {t.nav.cta}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-300 dark:border-white/15 text-slate-900 dark:text-[#F8FAFC] hover:border-blue-600/60 hover:text-blue-700 dark:hover:border-[#38BDF8]/50 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X size={17} strokeWidth={1.75} /> : <Menu size={17} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Menu */}
      <div
        className={`lg:hidden mx-auto max-w-6xl overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileOpen ? 'max-h-[420px] opacity-100 mt-2' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <nav
          aria-label={t.nav.mobileNavAria}
          className="glass-panel flex flex-col gap-1 p-3 bg-white/95 dark:bg-[#111827]/95"
        >
          {navLinks.map((item) => {
            const active = isLinkActive(item);
            return (
              <Link
                key={item.sectionId}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-600/10 text-blue-700 dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                    : 'text-slate-800 hover:bg-slate-100 dark:text-[#F8FAFC] dark:hover:bg-white/[0.04]'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="mt-2 border-t border-slate-200 dark:border-white/10 pt-3">
            <Button
              variant="primary"
              to={path === '/' ? '/#contact' : '/contact'}
              className="w-full !min-h-[44px]"
              onClick={() => setMobileOpen(false)}
            >
              {t.nav.cta}
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default SiteHeader;
