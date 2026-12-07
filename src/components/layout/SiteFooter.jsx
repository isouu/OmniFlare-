import { Facebook, Instagram, Mail, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../data/translations.js';
import Link from '../ui/Link.jsx';
import LogoWordmark from '../ui/LogoWordmark.jsx';

const CURRENT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  const { t } = useApp();

  return (
    <footer className="relative z-10 mt-20 border-t border-white/10 bg-[#0B0F0E]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          {/* Logo & Short Description */}
          <div className="space-y-3 max-w-sm">
            <Link to="/" aria-label={t.footer.homeAria} className="logo-link inline-flex items-center">
              <LogoWordmark size={32} textClass="text-base" />
            </Link>
            <p className="text-sm text-[#94A3B8]">{t.footer.tagline}</p>
            <a
              href={SOCIAL_LINKS.email}
              dir="ltr"
              className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#39FF14] transition-colors"
            >
              <Mail size={14} strokeWidth={1.75} className="text-[#39FF14]" />
              <span>{CONTACT_EMAIL}</span>
            </a>
          </div>

          {/* 5 Navigation Links */}
          <nav aria-label={t.footer.navAria} className="flex flex-wrap items-center gap-6 text-sm">
            <Link to="/" className="text-[#94A3B8] hover:text-[#39FF14] transition-colors">
              {t.nav.home}
            </Link>
            <Link to="/services" className="text-[#94A3B8] hover:text-[#39FF14] transition-colors">
              {t.nav.services}
            </Link>
            <Link to="/projects" className="text-[#94A3B8] hover:text-[#39FF14] transition-colors">
              {t.nav.projects}
            </Link>
            <Link to="/about" className="text-[#94A3B8] hover:text-[#39FF14] transition-colors">
              {t.nav.about}
            </Link>
            <Link to="/contact" className="text-[#94A3B8] hover:text-[#39FF14] transition-colors">
              {t.nav.contact}
            </Link>
          </nav>

          {/* Small Social Media Icons */}
          <div className="flex items-center gap-2.5" aria-label={t.footer.socialTitle}>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label={t.footer.instagramLabel}
              title={t.footer.instagramLabel}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-[#39FF14]/50 hover:text-[#39FF14] transition-colors"
            >
              <Instagram size={16} strokeWidth={1.75} />
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label={t.footer.facebookLabel}
              title={t.footer.facebookLabel}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-[#39FF14]/50 hover:text-[#39FF14] transition-colors"
            >
              <Facebook size={16} strokeWidth={1.75} />
            </a>
            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label={t.footer.whatsappLabel}
              title={t.footer.whatsappLabel}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-[#39FF14]/50 hover:text-[#39FF14] transition-colors"
            >
              <MessageCircle size={16} strokeWidth={1.75} />
            </a>
            <a
              href={SOCIAL_LINKS.email}
              aria-label={t.footer.emailLabel}
              title={t.footer.emailLabel}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-[#39FF14]/50 hover:text-[#39FF14] transition-colors"
            >
              <Mail size={16} strokeWidth={1.75} />
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-xs text-[#94A3B8]">
          <p>&copy; {CURRENT_YEAR} {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
