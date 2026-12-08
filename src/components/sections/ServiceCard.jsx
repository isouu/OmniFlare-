import { Code2, Compass, Cpu, Globe, Layers, Workflow } from 'lucide-react';

const SERVICE_ICONS = {
  Code2,
  Globe,
  Cpu,
  Layers,
  Workflow,
  Compass,
};

export function ServiceCard({ service }) {
  const Icon = SERVICE_ICONS[service.iconName] || Code2;

  return (
    <article className="glass-card glass-card-interactive group flex h-full flex-col justify-between">
      <div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 transition-colors duration-300 group-hover:border-blue-600/45 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8] dark:group-hover:border-[#38BDF8]/50">
          <Icon size={20} strokeWidth={1.65} />
        </div>

        <h3 className="mt-5 text-[20px] font-semibold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-blue-700 dark:text-[#F8FAFC] dark:group-hover:text-[#38BDF8]">
          {service.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
          {service.shortDescription}
        </p>
      </div>
    </article>
  );
}

export default ServiceCard;
