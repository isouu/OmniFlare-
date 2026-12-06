import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import Button from '../ui/Button.jsx';
import LanguageSwitcher from '../ui/LanguageSwitcher.jsx';
import Link from '../ui/Link.jsx';
import LogoWordmark from '../ui/LogoWordmark.jsx';

export function SiteHeader() {
  const { path, activeSection, t } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Max 5 nav links + 1 CTA button
  const navLinks = [
    { href: path === '/' ? '/#hero' : '/', sectionId: 'hero', route: '/', label: t.nav.home },
    { href: path === '/' ? '/#services' : '/services', sectionId: 'services', route: '/services', label: t.nav.services },
    { href: path === '/' ? '/#projects' : '/projects', sectionId: 'projects', route: '/projects', label: t.nav.projects },
    { href: path === '/' ? '/#about' : '/about', sectionId: 'about', route: '/about', label: t.nav.about },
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
    return path === item.route;
  };

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6 lg:px-8">
      <div
        className={`mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-[16px] border px-4 sm:px-6 transition-all duration-300 backdrop-blur-xl ${
          scrolled
            ? 'border-white/15 bg-[#0B0F0E]/85 shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
            : 'border-white/10 bg-[#0B0F0E]/65'
        }`}
      >
        {/* Left: Symbol (34px) + Static Orbitron Wordmark inside one homepage link */}
        <Link
          to="/"
          aria-label={t.nav.homeAria}
          onClick={() => setMobileOpen(false)}
          className="logo-link inline-flex items-center whitespace-nowrap shrink-0"
        >
          <LogoWordmark size={34} textClass="text-lg" />
        </Link>

        {/* Center: 5 Navigation Links with Scroll Spy */}
        <nav aria-label={t.nav.mainNavAria} className="hidden lg:flex items-center gap-7">
          {navLinks.map((item) => {
            const active = isLinkActive(item);
            return (
              <Link
                key={item.sectionId}
                to={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#39FF14]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0.5 left-0 h-[2px] rounded-full bg-[#39FF14] transition-transform duration-300 ltr:origin-left rtl:origin-right ${
                    active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Always-visible Language Switcher + CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2.5 shrink-0">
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
            className="flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-white/15 text-[#F8FAFC] hover:border-[#39FF14]/50 hover:text-[#39FF14] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Menu (Navigation + CTA only; Language Switcher stays always visible in navbar) */}
      <div
        className={`lg:hidden mx-auto max-w-6xl overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileOpen ? 'max-h-[420px] opacity-100 mt-2' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <nav
          aria-label={t.nav.mobileNavAria}
          className="glass-panel flex flex-col gap-1 p-3 bg-[#141B19]/95"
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
                    ? 'bg-[#39FF14]/15 text-[#39FF14]'
                    : 'text-[#F8FAFC] hover:bg-white/[0.04]'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="mt-2 border-t border-white/10 pt-3">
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
