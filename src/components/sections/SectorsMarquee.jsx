import {
  Building2,
  Factory,
  GraduationCap,
  Package,
  Plane,
  Rocket,
  Scale,
  ShoppingBag,
  Stethoscope,
  Truck,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { SECTORS } from '../../data/sectors.js';

const SECTOR_ICONS = {
  ShoppingBag,
  Stethoscope,
  Truck,
  Building2,
  GraduationCap,
  Utensils,
  Scale,
  Package,
  Factory,
  Rocket,
  Plane,
};

function MarqueeRow({ items, dir, animationClass, isMuted = false }) {
  const repeated = [...items, ...items];

  return (
    <div dir="ltr" className="w-full overflow-hidden py-2">
      <div className={`flex w-max items-center ${animationClass}`}>
        {repeated.map((item, idx) => {
          const Icon = SECTOR_ICONS[item.iconName] || Rocket;
          return (
            <div key={`${item.id}-${idx}`} className="flex items-center shrink-0">
              <span
                dir={dir}
                className={`inline-flex items-center gap-2 px-5 sm:px-7 text-sm sm:text-base font-medium whitespace-nowrap transition-colors duration-200 ${
                  isMuted
                    ? 'text-slate-500 hover:text-blue-700 dark:text-[#64748B] dark:hover:text-[#38BDF8]'
                    : 'text-slate-700 hover:text-blue-700 dark:text-[#CBD5E1] dark:hover:text-[#38BDF8]'
                }`}
              >
                <Icon
                  size={16}
                  strokeWidth={1.7}
                  className="shrink-0 opacity-80"
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
              <span
                aria-hidden="true"
                className="text-xs font-semibold text-blue-600/50 dark:text-[#38BDF8]/45 select-none"
              >
                •
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SectorsMarquee() {
  const { lang, dir, t } = useApp();
  const title = t.sectorsMarquee?.title;
  const localizedItems = SECTORS.map((s) => ({
    id: s.id,
    iconName: s.iconName,
    label: s.label[lang] || s.label.en,
  }));
  const row1 = localizedItems.slice(0, 6);
  const row2 = localizedItems.slice(6);

  return (
    <section
      aria-labelledby="sectors-marquee-title"
      className="marquee-wrapper relative border-y border-slate-200/80 dark:border-white/[0.07] bg-slate-100/50 dark:bg-[#0D131F]/45 py-4 sm:py-5 overflow-hidden"
    >
      {title && (
        <p
          id="sectors-marquee-title"
          className="mb-2 px-4 text-center text-xs font-semibold uppercase tracking-wider rtl:tracking-normal text-slate-500 dark:text-[#94A3B8]"
        >
          {title}
        </p>
      )}
      <div
        className="mx-auto max-w-7xl overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
        }}
      >
        <MarqueeRow items={row1} dir={dir} animationClass="animate-marquee-rtl" />
        <MarqueeRow items={row2} dir={dir} animationClass="animate-marquee-ltr" isMuted />
      </div>
    </section>
  );
}

export default SectorsMarquee;
