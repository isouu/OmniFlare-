import { ChevronDown, ChevronUp, ExternalLink, FolderGit2, Star } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { getLocalizedField, sanitizePublicUrl } from '../../lib/supabasePublic.js';

export function ProjectCard({ project, lang: propLang }) {
  const { lang: ctxLang, t } = useApp();
  const [expanded, setExpanded] = useState(false);

  const lang = propLang || ctxLang;
  const p = t.sections.projects;

  const title = getLocalizedField(project.title, lang) || project.name || 'Untitled Project';
  const description =
    getLocalizedField(project.description, lang) || project.shortDescription || '';
  const coverUrl = sanitizePublicUrl(project.cover_url);
  const liveUrl = sanitizePublicUrl(project.live_url);
  const categoryKey = project.category || 'web';
  const categoryLabel =
    categoryKey === 'ai'
      ? p.categories?.systems || 'Systems'
      : p.categories?.[categoryKey] || categoryKey;
  const offerKey = project.offer_tier || '';
  const offerLabel = offerKey ? p.offerTiers?.[offerKey] || offerKey : '';
  const isSpecial = Boolean(project.featured);

  const hasLongDescription = description.length > 130 || description.includes('\n');
  const canExpand = hasLongDescription;

  return (
    <article
      className={`glass-card glass-card-interactive group flex h-full flex-col justify-between ${
        isSpecial
          ? '!border-amber-500/50 hover:!border-amber-500/80 dark:!border-[#FACC15]/40 dark:hover:!border-[#FACC15]/75 hover:shadow-[0_14px_34px_rgba(250,204,21,0.14)]'
          : ''
      }`}
    >
      <div>
        <div
          className={`relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border bg-slate-100 dark:bg-[#111827] transition-colors duration-300 ${
            isSpecial
              ? 'border-amber-500/40 group-hover:border-amber-500/70 dark:border-[#FACC15]/30 dark:group-hover:border-[#FACC15]/60'
              : 'border-slate-200 group-hover:border-blue-600/40 dark:border-white/10 dark:group-hover:border-[#38BDF8]/40'
          }`}
        >
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <FolderGit2
                size={28}
                strokeWidth={1.5}
                className={isSpecial ? 'text-amber-600 dark:text-[#FACC15]' : 'text-blue-700 dark:text-[#38BDF8]'}
              />
              <p className="mt-2 text-xs font-medium text-slate-600 dark:text-[#94A3B8]">
                {categoryLabel}
              </p>
            </div>
          )}

          {isSpecial && (
            <span className="absolute top-2.5 ltr:right-2.5 rtl:left-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#FACC15]/65 bg-[#090C12]/85 px-3 py-1 text-[11px] font-bold tracking-wide rtl:tracking-normal text-[#FDE047] shadow-[0_0_14px_rgba(250,204,21,0.28)] backdrop-blur-md">
              <Star size={11} className="fill-[#FACC15] text-[#FACC15]" />
              <span>{p.featured}</span>
            </span>
          )}
        </div>

        {/* Prominent Project Title */}
        <h3
          className={`mt-4 text-xl sm:text-[22px] font-bold leading-snug tracking-tight rtl:tracking-normal text-slate-900 dark:text-white transition-colors duration-300 ${
            isSpecial
              ? 'group-hover:text-amber-600 dark:group-hover:text-[#FDE047]'
              : 'group-hover:text-blue-700 dark:group-hover:text-[#38BDF8]'
          }`}
        >
          {title}
        </h3>

        {/* Category & Offer Tier (Tech stack omitted for privacy) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-md border border-blue-600/25 bg-blue-600/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-[#38BDF8]/25 dark:bg-[#38BDF8]/10 dark:text-[#38BDF8]">
            {categoryLabel}
          </span>
          {offerLabel && (
            <span className="text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal text-slate-600 dark:text-[#CBD5E1]">
              · {offerLabel}
            </span>
          )}
        </div>

        {description && (
          <p
            className={`mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8] whitespace-pre-line ${
              expanded ? '' : 'line-clamp-3'
            }`}
          >
            {description}
          </p>
        )}

        {canExpand && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
          >
            <span>{expanded ? p.showLess : p.readMore}</span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        )}
      </div>

      {liveUrl && (
        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200 dark:border-white/10 pt-4">
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 text-white dark:bg-[#38BDF8] dark:text-[#090C12] px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
          >
            <ExternalLink size={13} />
            <span>{p.liveDemo}</span>
          </a>
        </div>
      )}
    </article>
  );
}

export default ProjectCard;
