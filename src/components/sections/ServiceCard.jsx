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
        <div className="flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#141B19] text-[#39FF14] transition-colors duration-300 group-hover:border-[#39FF14]/50">
            <Icon size={20} strokeWidth={1.65} />
          </div>
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#FF6A00]/55 transition-colors duration-300 group-hover:bg-[#FF6A00]"
          />
        </div>

        <h3 className="mt-5 text-[20px] font-semibold leading-snug text-[#F8FAFC] transition-colors duration-300 group-hover:text-[#39FF14]">
          {service.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
          {service.shortDescription}
        </p>
      </div>
    </article>
  );
}

export default ServiceCard;
