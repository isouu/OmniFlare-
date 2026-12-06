import { FolderGit2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

export function ProjectCard({ project }) {
  const { t } = useApp();

  return (
    <article className="glass-card glass-card-interactive group flex h-full flex-col justify-between">
      <div>
        <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center rounded-[12px] border border-white/10 bg-[#141B19] p-6 text-center transition-colors duration-300 group-hover:border-[#39FF14]/35">
          <span
            aria-hidden="true"
            className="absolute top-3 ltr:right-3 rtl:left-3 h-1.5 w-1.5 rounded-full bg-[#FF6A00]/55 transition-colors duration-300 group-hover:bg-[#FF6A00]"
          />
          <FolderGit2 size={28} strokeWidth={1.5} className="text-[#39FF14]" />
          <p className="mt-3 text-xs font-medium text-[#94A3B8]">
            {t.sections.projects.emptyBadge}
          </p>
        </div>

        <h3 className="mt-5 text-[20px] font-semibold leading-snug text-[#F8FAFC] transition-colors duration-300 group-hover:text-[#39FF14]">
          {project.name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
          {project.shortDescription}
        </p>
      </div>
    </article>
  );
}

export default ProjectCard;
