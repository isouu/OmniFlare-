import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import ContentSection from '../components/sections/ContentSection.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';

export function TermsPage() {
  const { dir, t } = useApp();
  const terms = t.terms;
  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <ContentSection
      id="terms"
      kicker={terms.kicker}
      title={terms.title}
      description={terms.subtitle}
      className="pt-12"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/75 px-4 py-3 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-[#111827]/75 dark:text-[#94A3B8]">
          <span className="inline-flex items-center gap-2 text-blue-700 dark:text-[#38BDF8]">
            <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
            <span>{terms.lastUpdated}</span>
          </span>
          <Button variant="tertiary" to="/" className="!min-h-0 !py-0 !text-xs">
            <BackArrow size={14} strokeWidth={2} aria-hidden="true" />
            <span>{terms.backHome}</span>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {terms.clauses.map((clause, idx) => (
            <Reveal key={clause.title} delay={idx * 45}>
              <article className="glass-card glass-card-interactive h-full">
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {clause.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                  {clause.body}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="pt-4 text-center">
          <Button variant="primary" to="/#contact" showArrow>
            {terms.contactCta}
          </Button>
        </div>
      </div>
    </ContentSection>
  );
}

export default TermsPage;
