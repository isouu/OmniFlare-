import { Cpu, LifeBuoy, ShieldCheck, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { getCompanyData } from '../../data/company.js';
import Reveal from '../ui/Reveal.jsx';
import ContentSection from './ContentSection.jsx';

const PILLAR_ICONS = {
  Zap,
  ShieldCheck,
  Cpu,
  LifeBuoy,
};

export function WhyChooseSection() {
  const { lang, t } = useApp();
  const whyMeta = t.sections.why;
  const { why: pillars } = getCompanyData(lang);

  return (
    <ContentSection
      id="why-omniflare"
      kicker={whyMeta.name}
      title={whyMeta.title}
      description={whyMeta.description}
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((pillar, idx) => {
          const Icon = PILLAR_ICONS[pillar.iconName] || Zap;
          return (
            <Reveal key={pillar.title || idx} delay={idx * 50}>
              <article className="glass-card flex h-full flex-col justify-between p-6">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8]">
                    <Icon size={18} strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold text-blue-700 dark:text-[#38BDF8]">
                    {pillar.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                    {pillar.description}
                  </p>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </ContentSection>
  );
}

export default WhyChooseSection;
