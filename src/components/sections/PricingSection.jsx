import { ArrowLeft, ArrowRight, Check, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { getCompanyData } from '../../data/company.js';
import Button from '../ui/Button.jsx';
import Reveal from '../ui/Reveal.jsx';
import ContentSection from './ContentSection.jsx';

export function PricingSection() {
  const { lang, dir, path, t, navigate, setQuizPrefill } = useApp();
  const pricing = t.sections.pricing;
  const { pricing: plans } = getCompanyData(lang);
  const contactTarget = path === '/' ? '/#contact' : '/contact';
  const QuizArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const handleSelectPlan = (plan) => {
    setQuizPrefill({
      projectType: plan.projectType || '',
      budget: plan.budget || '',
      subject: plan.title,
    });
    navigate(contactTarget);
  };

  return (
    <ContentSection
      id="pricing"
      kicker={pricing.name}
      title={pricing.title}
      description={pricing.description}
    >
      {/* Clear Terms Header Strip */}
      {Array.isArray(pricing.termsBanner) && pricing.termsBanner.length > 0 && (
        <Reveal>
          <div className="mb-10 grid gap-3 border-y border-slate-200 py-4 text-xs sm:text-sm font-medium text-slate-700 dark:border-white/10 dark:text-[#CBD5E1] sm:grid-cols-3">
            {pricing.termsBanner.map((item) => (
              <div key={item} className="flex items-center gap-2">
                <Check
                  size={15}
                  strokeWidth={2.2}
                  className="shrink-0 text-blue-600 dark:text-[#38BDF8]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      {/* Tier Grid with Featured Pro Centerpiece */}
      <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
        {plans.map((plan, idx) => {
          const isPro = Boolean(plan.featured);
          return (
            <Reveal key={plan.id} delay={idx * 60}>
              <article
                className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-6 sm:p-8 transition-[transform,border-color,box-shadow] duration-200 ${
                  isPro
                    ? 'border-blue-600/75 bg-white shadow-[0_20px_50px_rgba(37,99,235,0.14)] lg:-my-3 lg:py-10 dark:border-[#38BDF8]/70 dark:bg-[#0D131F] dark:shadow-[0_22px_54px_rgba(56,189,248,0.16)]'
                    : 'border-slate-200/90 bg-white/85 shadow-[0_10px_30px_rgba(15,23,42,0.05)] hover:-translate-y-1 hover:border-blue-600/45 dark:border-white/10 dark:bg-white/[0.03] dark:shadow-[0_12px_32px_rgba(0,0,0,0.28)] dark:hover:border-[#38BDF8]/45'
                }`}
              >
                {/* Top Luminous Accent Strip on Featured Plan */}
                {isPro && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-sky-400 to-blue-600 dark:from-[#38BDF8] dark:via-blue-500 dark:to-[#38BDF8]"
                  />
                )}

                <div>
                  {/* Header + Recommended Tag (Clean typographic eyebrow, zero rounded pill clutter) */}
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-logo text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 tabular-nums">
                      0{idx + 1}
                    </span>
                    {isPro && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-blue-700 dark:text-[#38BDF8]">
                        <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                        <span>{pricing.popularBadge}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {plan.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                    {plan.subtitle}
                  </p>

                  {/* Price Callout Block */}
                  <div
                    className={`mt-6 rounded-xl border p-4 sm:p-5 ${
                      isPro
                        ? 'border-blue-600/20 bg-blue-600/[0.05] dark:border-[#38BDF8]/25 dark:bg-[#38BDF8]/[0.06]'
                        : 'border-slate-200/80 bg-slate-50/80 dark:border-white/10 dark:bg-[#090C12]/60'
                    }`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal text-slate-500 dark:text-[#94A3B8]">
                      {pricing.startingFrom}
                    </p>
                    <p
                      className={`mt-1 text-3xl sm:text-[34px] font-extrabold tracking-tight rtl:tracking-normal tabular-nums ${
                        isPro
                          ? 'text-blue-700 dark:text-[#38BDF8]'
                          : 'text-slate-900 dark:text-[#F8FAFC]'
                      }`}
                    >
                      {plan.price}
                    </p>

                    {/* 2-Column Spec Bar: Delivery Timeline & Warranty */}
                    <div className="mt-4 grid grid-cols-2 divide-x rtl:divide-x-reverse divide-slate-200 border-t border-slate-200/80 pt-3 text-xs dark:divide-white/10 dark:border-white/10">
                      <div className="pe-3">
                        <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                          {pricing.timelineLabel}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
                          <Clock size={12} strokeWidth={2} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
                          <span>{plan.timeline}</span>
                        </p>
                      </div>
                      <div className="ps-3">
                        <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                          {pricing.warrantyLabel}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
                          <ShieldCheck size={12} strokeWidth={2} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
                          <span>{plan.warranty}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Included Deliverables */}
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-[#CBD5E1]"
                      >
                        <Check
                          size={16}
                          strokeWidth={2.2}
                          className="mt-0.5 shrink-0 text-blue-600 dark:text-[#38BDF8]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  <Button
                    variant={isPro ? 'primary' : 'secondary'}
                    onClick={() => handleSelectPlan(plan)}
                    showArrow
                    className="w-full"
                  >
                    {pricing.cta}
                  </Button>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      {/* Direct Link to Fit Quiz */}
      {pricing.quizPrompt && pricing.quizLink && (
        <Reveal delay={140}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2 text-center text-sm text-slate-600 dark:text-[#94A3B8]">
            <span>{pricing.quizPrompt}</span>
            <a
              href="#quiz"
              onClick={(e) => {
                e.preventDefault();
                navigate('/#quiz');
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline dark:text-[#38BDF8]"
            >
              <span>{pricing.quizLink}</span>
              <QuizArrow size={14} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      )}
    </ContentSection>
  );
}

export default PricingSection;
