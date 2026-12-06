import ContentSection from '../components/sections/ContentSection.jsx';
import WhereWeAreSection from '../components/sections/WhereWeAreSection.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getCompanyData } from '../data/company.js';

export function AboutPage() {
  const { lang, t } = useApp();
  const company = getCompanyData(lang);

  return (
    <>
      <ContentSection
        id="about"
        kicker={t.sections.about.name}
        title={t.sections.about.title}
        className="pt-12"
      >
        <div className="grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="glass-card glass-card-interactive h-full space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-[#F8FAFC]">
                  {t.sections.about.missionTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                  {t.sections.about.missionText}
                </p>
              </div>

              <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                {company.values.map((val) => (
                  <div key={val.title}>
                    <h4 className="text-sm font-semibold text-[#F8FAFC]">{val.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={80} className="lg:col-span-6">
            <div className="glass-card glass-card-interactive h-full space-y-5">
              <h3 className="text-xl font-semibold text-[#F8FAFC]">
                {t.sections.about.teamTitle}
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {company.teamSlots.map((slot) => (
                  <div
                    key={slot.role}
                    className="rounded-xl border border-white/10 bg-[#141B19] p-4 transition-colors duration-300 hover:border-[#39FF14]/40"
                  >
                    <p className="text-xs font-medium text-[#39FF14]">{slot.role}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-5 space-y-3">
                <h4 className="text-sm font-semibold text-[#F8FAFC]">
                  {t.sections.about.faqTitle}
                </h4>
                {company.faq.map((item) => (
                  <div key={item.q}>
                    <p className="text-xs font-medium text-[#F8FAFC]">{item.q}</p>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </ContentSection>

      <WhereWeAreSection />
    </>
  );
}

export default AboutPage;
