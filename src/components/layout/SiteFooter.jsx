import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { buildWhatsAppUrl, CONTACT_EMAIL, SOCIAL_LINKS } from '../../data/translations.js';
import Link from '../ui/Link.jsx';
import LogoWordmark from '../ui/LogoWordmark.jsx';

const CURRENT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  const { t } = useApp();
  const whatsappUrl = buildWhatsAppUrl(t.whatsappFloating.prefilledMessage);
  const meta = t.businessMeta;

  return (
    <footer className="relative z-10 mt-20 border-t border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-[#0D131F]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          {/* Logo, Short Description, Working Hours & 69 Wilayas Coverage */}
          <div className="space-y-3 max-w-sm">
            <Link to="/" aria-label={t.footer.homeAria} className="logo-link inline-flex items-center">
              <LogoWordmark size={32} textClass="text-base" />
            </Link>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8]">{t.footer.tagline}</p>

            <div className="space-y-1.5 pt-1 text-xs sm:text-[13px] text-slate-600 dark:text-[#94A3B8]">
              <p className="flex items-center gap-2 tabular-nums">
                <MapPin size={14} strokeWidth={1.75} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
                <span>{meta.wilayasValue}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Clock size={14} strokeWidth={1.75} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
                <span>{meta.hoursValue}</span>
              </p>
              <a
                href={SOCIAL_LINKS.email}
                dir="ltr"
                className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors"
              >
                <Mail size={14} strokeWidth={1.75} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            </div>
          </div>

          {/* 5 Navigation Links */}
          <nav aria-label={t.footer.navAria} className="flex flex-wrap items-center gap-6 text-sm">
            <Link to="/" className="text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors">
              {t.nav.home}
            </Link>
            <Link to="/services" className="text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors">
              {t.nav.services}
            </Link>
            <Link to="/projects" className="text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors">
              {t.nav.projects}
            </Link>
            <Link to="/#faq" className="text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors">
              {t.nav.faq}
            </Link>
            <Link to="/contact" className="text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors">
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
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-600/50 hover:text-blue-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-[#94A3B8] dark:hover:border-[#38BDF8]/50 dark:hover:text-[#38BDF8] transition-colors"
            >
              <Instagram size={16} strokeWidth={1.75} />
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label={t.footer.facebookLabel}
              title={t.footer.facebookLabel}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-600/50 hover:text-blue-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-[#94A3B8] dark:hover:border-[#38BDF8]/50 dark:hover:text-[#38BDF8] transition-colors"
            >
              <Facebook size={16} strokeWidth={1.75} />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={t.footer.whatsappLabel}
              title={t.footer.whatsappLabel}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-600/50 hover:text-blue-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-[#94A3B8] dark:hover:border-[#38BDF8]/50 dark:hover:text-[#38BDF8] transition-colors"
            >
              <MessageCircle size={16} strokeWidth={1.75} />
            </a>
            <a
              href={SOCIAL_LINKS.email}
              aria-label={t.footer.emailLabel}
              title={t.footer.emailLabel}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-600/50 hover:text-blue-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-[#94A3B8] dark:hover:border-[#38BDF8]/50 dark:hover:text-[#38BDF8] transition-colors"
            >
              <Mail size={16} strokeWidth={1.75} />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-white/10 pt-6 text-xs text-slate-500 dark:text-[#94A3B8]">
          <p>&copy; {CURRENT_YEAR} {t.footer.rights}</p>
          <Link
            to="/terms"
            className="text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] underline decoration-dotted underline-offset-4 transition-colors"
          >
            {t.footer.terms}
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
