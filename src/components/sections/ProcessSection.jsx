import { Clock, Code2, FileText, MessageSquare, Rocket, ShieldCheck, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { getCompanyData } from '../../data/company.js';
import Reveal from '../ui/Reveal.jsx';
import ContentSection from './ContentSection.jsx';

const STEP_ICONS = {
  MessageSquare,
  FileText,
  Code2,
  Rocket,
};

const TERM_ICONS = {
  Wallet,
  ShieldCheck,
  Clock,
};

export function ProcessSection() {
  const { lang, t } = useApp();
  const proc = t.sections.process;
  const { processSteps, workTerms } = getCompanyData(lang);

  return (
    <ContentSection
      id="process"
      kicker={proc.name}
      title={proc.title}
      description={proc.description}
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((item, idx) => {
          const Icon = STEP_ICONS[item.iconName] || MessageSquare;
          return (
            <Reveal key={item.step} delay={idx * 55}>
              <article className="glass-card glass-card-interactive group h-full">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-blue-700 transition-colors duration-300 group-hover:border-blue-600/50 dark:border-white/10 dark:bg-[#111827] dark:text-[#38BDF8] dark:group-hover:border-[#38BDF8]/50">
                    <Icon size={20} strokeWidth={1.7} />
                  </div>
                  <span className="font-logo text-sm font-bold text-slate-400 group-hover:text-blue-700 dark:text-white/35 dark:group-hover:text-[#38BDF8] transition-colors">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900 transition-colors duration-300 group-hover:text-blue-700 dark:text-[#F8FAFC] dark:group-hover:text-[#38BDF8]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                  {item.description}
                </p>
              </article>
            </Reveal>
          );
        })}
      </div>

      {/* Transparent Work Terms (Deposit, Warranty, Timeline) */}
      <Reveal delay={140} className="mt-8">
        <div className="glass-panel p-6 sm:p-7">
          <h3 className="text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {proc.termsTitle}
          </h3>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {workTerms.map((term) => {
              const Icon = TERM_ICONS[term.iconName] || ShieldCheck;
              return (
                <div
                  key={term.label}
                  className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-[#0D131F]/80"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/25 bg-blue-600/10 text-blue-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#38BDF8]">
                    <Icon size={18} strokeWidth={1.8} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      {term.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                      {term.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </ContentSection>
  );
}

export default ProcessSection;
