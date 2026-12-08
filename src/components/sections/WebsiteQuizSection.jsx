import { ArrowLeft, ArrowRight, Check, Clock, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import ContentSection from './ContentSection.jsx';
import Button from '../ui/Button.jsx';
import Reveal from '../ui/Reveal.jsx';

function recommendTier({ q1, q2, q3 }) {
  if (q3 === 'high' || q1 === 'enterprise' || q2 === 'yes_custom') {
    return 'premium';
  }
  if (q3 === 'mid' || q2 === 'yes_store' || q1 === 'commerce') {
    return 'pro';
  }
  return 'starter';
}

export function WebsiteQuizSection() {
  const { dir, t, navigate, setQuizPrefill } = useApp();
  const q = t.quiz;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ q1: '', q2: '', q3: '' });

  const questions = [
    { key: 'q1', data: q.q1 },
    { key: 'q2', data: q.q2 },
    { key: 'q3', data: q.q3 },
  ];

  const isComplete = step >= questions.length;
  const currentQ = questions[Math.min(step, questions.length - 1)];
  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleSelectOption = (questionKey, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionKey]: optionId }));
    setStep((prev) => Math.min(questions.length, prev + 1));
  };

  const handleReset = () => {
    setAnswers({ q1: '', q2: '', q3: '' });
    setStep(0);
  };

  const recommendedKey = recommendTier(answers);
  const rec = q.results[recommendedKey] || q.results.pro;

  const handleApplyRecommendation = () => {
    setQuizPrefill({
      projectType: rec.projectType,
      budget: rec.budget,
      subject: rec.title,
    });
    navigate('/#contact');
  };

  return (
    <ContentSection
      id="quiz"
      kicker={q.kicker}
      title={q.title}
      description={q.description}
    >
      <Reveal>
        <div className="glass-panel mx-auto max-w-3xl p-6 sm:p-8">
          {!isComplete ? (
            <div>
              {/* Step Header & Progress */}
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-wider rtl:tracking-normal text-blue-700 dark:text-[#38BDF8] tabular-nums">
                  {q.stepOf
                    .replace('{current}', String(step + 1))
                    .replace('{total}', String(questions.length))}
                </span>

                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {questions.map((item, idx) => (
                    <span
                      key={item.key}
                      className={`h-1.5 w-8 rounded-full transition-colors duration-200 ${
                        idx <= step
                          ? 'bg-blue-600 dark:bg-[#38BDF8]'
                          : 'bg-slate-200 dark:bg-white/10'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="mt-5 text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                {currentQ.data.title}
              </h3>

              <div className="mt-6 grid gap-3">
                {currentQ.data.options.map((opt) => {
                  const selected = answers[currentQ.key] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(currentQ.key, opt.id)}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-5 py-4 text-start text-sm sm:text-base font-medium transition-all duration-200 cursor-pointer ${
                        selected
                          ? 'border-blue-600 bg-blue-600/10 text-blue-800 dark:border-[#38BDF8] dark:bg-[#38BDF8]/12 dark:text-[#F8FAFC]'
                          : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-600/50 hover:bg-blue-50/50 dark:border-white/10 dark:bg-[#0D131F]/80 dark:text-[#E2E8F0] dark:hover:border-[#38BDF8]/50 dark:hover:bg-[#38BDF8]/8'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-blue-600 bg-blue-600 text-white dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-[#090C12]'
                            : 'border-slate-300 dark:border-white/20'
                        }`}
                      >
                        {selected && <Check size={14} strokeWidth={2.5} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {step > 0 && (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                  >
                    <BackArrow size={15} />
                    <span>{q.back}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider rtl:tracking-normal text-blue-700 dark:text-[#38BDF8]">
                    {q.resultKicker}
                  </p>
                  <h3 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {rec.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] max-w-xl">
                    {rec.subtitle}
                  </p>
                </div>

                <div className="text-start sm:text-end">
                  <p className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#CBD5E1]">
                    <Clock size={14} className="text-blue-600 dark:text-[#38BDF8]" />
                    <span>
                      {q.timelineLabel}: {rec.timeline}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  {q.resultReasonsTitle}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {rec.reasons.map((reason) => (
                    <li
                      key={reason}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#CBD5E1]"
                    >
                      <Check
                        size={16}
                        strokeWidth={2.2}
                        className="mt-0.5 shrink-0 text-blue-600 dark:text-[#38BDF8]"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10 pt-5">
                <Button variant="primary" showArrow onClick={handleApplyRecommendation}>
                  {q.applyCta}
                </Button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 dark:text-[#94A3B8] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>{q.retake}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </Reveal>
    </ContentSection>
  );
}

export default WebsiteQuizSection;
