import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { getCompanyData } from '../../data/company.js';
import ContentSection from './ContentSection.jsx';
import Reveal from '../ui/Reveal.jsx';

export function FaqChatBox() {
  const { lang, t } = useApp();
  const { faq } = getCompanyData(lang);
  const faqCopy = t.sections.faq;
  const [openIdx, setOpenIdx] = useState(0);

  const limitedFaq = faq.slice(0, 6);

  return (
    <ContentSection
      id="faq"
      kicker={faqCopy.title}
      title={faqCopy.title}
      description={faqCopy.subtitle}
    >
      <div className="mx-auto max-w-3xl space-y-4">
        {limitedFaq.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <Reveal key={item.q} delay={idx * 40}>
              <div className="glass-card overflow-hidden transition-all duration-200">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-4 px-5 text-start font-bold text-slate-900 dark:text-[#F8FAFC] cursor-pointer"
                >
                  <span className="text-base sm:text-lg">{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-blue-600 dark:text-[#38BDF8] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-[#94A3B8] border-t border-slate-200/80 dark:border-white/10">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            </Reveal>
          );
        })}

        <div className="mt-8 text-center">
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-blue-700 dark:text-[#38BDF8] underline decoration-dashed underline-offset-4 hover:opacity-80"
          >
            {faqCopy.moreCta}
          </a>
        </div>
      </div>
    </ContentSection>
  );
}

export default FaqChatBox;
