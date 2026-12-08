import { Facebook, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { buildWhatsAppUrl, CONTACT_EMAIL, SOCIAL_LINKS } from '../../data/translations.js';

export function DirectContactCard() {
  const { t } = useApp();
  const c = t.sections.contact;
  const whatsappHref = buildWhatsAppUrl(t.whatsappFloating.prefilledMessage);

  return (
    <aside className="glass-card glass-card-interactive flex h-full flex-col justify-between space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
          {c.directTitle}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
          {c.directSubtitle}
        </p>

        <div className="mt-6 space-y-4 border-t border-slate-200 dark:border-white/10 pt-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8]">
              <MapPin size={18} strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                {c.locationLabel}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                {c.locationValue}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8]">
              <Mail size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                {c.emailLabel}
              </p>
              <a
                href={SOCIAL_LINKS.email}
                dir="ltr"
                className="mt-0.5 block truncate text-sm font-semibold text-blue-700 hover:underline dark:text-[#38BDF8] rtl:text-right"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8]">
              <Instagram size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                Instagram
              </p>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
                className="mt-0.5 block truncate text-sm font-semibold text-blue-700 hover:underline dark:text-[#38BDF8] rtl:text-right"
              >
                instagram.com/omniflare
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8]">
              <Facebook size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                Facebook
              </p>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
                className="mt-0.5 block truncate text-sm font-semibold text-blue-700 hover:underline dark:text-[#38BDF8] rtl:text-right"
              >
                facebook.com/omniflare
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-white/10 pt-5 space-y-3">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#25D366] px-5 text-sm font-semibold text-[#062412] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#20BD5A] hover:shadow-[0_10px_24px_rgba(37,211,102,0.28)]"
        >
          <MessageCircle size={18} strokeWidth={2} />
          <span>{c.whatsappCta}</span>
        </a>
        <p className="text-center text-xs text-slate-500 dark:text-[#94A3B8]">
          {c.responseTimeNote}
        </p>
      </div>
    </aside>
  );
}

export default DirectContactCard;
