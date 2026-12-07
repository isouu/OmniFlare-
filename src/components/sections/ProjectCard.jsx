import { ChevronDown, ChevronUp, ExternalLink, FolderGit2, Github, Star } from 'lucide-react';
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
  const repoUrl = sanitizePublicUrl(project.repo_url);
  const tags = Array.isArray(project.tags) ? project.tags : [];
  const categoryKey = project.category || 'web';
  const categoryLabel = p.categories?.[categoryKey] || categoryKey;
  const isSpecial = Boolean(project.featured);

  const hasLongDescription = description.length > 130 || description.includes('\n');
  const hasExtraTags = tags.length > 3;
  const canExpand = hasLongDescription || hasExtraTags;
  const visibleTags = expanded ? tags : tags.slice(0, 3);

  return (
    <article
      className={`glass-card glass-card-interactive group flex h-full flex-col justify-between ${
        isSpecial
          ? '!border-[#FACC15]/40 hover:!border-[#FACC15]/75 hover:shadow-[0_14px_34px_rgba(250,204,21,0.12)]'
          : ''
      }`}
    >
      <div>
        <div
          className={`relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border bg-[#141B19] transition-colors duration-300 ${
            isSpecial
              ? 'border-[#FACC15]/30 group-hover:border-[#FACC15]/60'
              : 'border-white/10 group-hover:border-[#39FF14]/40'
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
                className={isSpecial ? 'text-[#FACC15]' : 'text-[#39FF14]'}
              />
              <p className="mt-2 text-xs font-medium text-[#94A3B8]">
                {categoryLabel}
              </p>
            </div>
          )}

          {isSpecial && (
            <span className="absolute top-2.5 ltr:right-2.5 rtl:left-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#FACC15]/65 bg-[#090A0B]/85 px-3 py-1 text-[11px] font-bold tracking-wide text-[#FDE047] shadow-[0_0_14px_rgba(250,204,21,0.28)] backdrop-blur-md">
              <Star size={11} className="fill-[#FACC15] text-[#FACC15]" />
              <span>{p.featured}</span>
            </span>
          )}
        </div>

        {/* Prominent Project Title */}
        <h3
          className={`mt-4 text-xl sm:text-[22px] font-bold leading-snug tracking-tight text-white transition-colors duration-300 ${
            isSpecial ? 'group-hover:text-[#FDE047]' : 'group-hover:text-[#39FF14]'
          }`}
        >
          {title}
        </h3>

        {/* Category & Tags */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-md border border-[#39FF14]/25 bg-[#39FF14]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#39FF14]">
            {categoryLabel}
          </span>
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#CBD5E1]"
            >
              {tag}
            </span>
          ))}
          {!expanded && hasExtraTags && (
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-[#94A3B8]">
              +{tags.length - 3}
            </span>
          )}
        </div>

        {description && (
          <p
            className={`mt-3 text-sm leading-relaxed text-[#94A3B8] whitespace-pre-line ${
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
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#39FF14] hover:underline cursor-pointer"
          >
            <span>{expanded ? p.showLess : p.readMore}</span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        )}
      </div>

      {(liveUrl || repoUrl) && (
        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#39FF14] px-3 py-1.5 text-xs font-semibold text-[#090A0B] transition-opacity hover:opacity-90"
            >
              <ExternalLink size={13} />
              <span>{p.liveDemo}</span>
            </a>
          )}
          {repoUrl && (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#39FF14]/60 hover:text-[#39FF14]"
            >
              <Github size={13} />
              <span>{p.sourceCode}</span>
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export default ProjectCard;
