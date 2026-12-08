import { Clock, MapPin, Zap } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import ContactForm from '../components/sections/ContactForm.jsx';
import ContentSection from '../components/sections/ContentSection.jsx';
import DirectContactCard from '../components/sections/DirectContactCard.jsx';
import FaqChatBox from '../components/sections/FaqChatBox.jsx';
import PricingSection from '../components/sections/PricingSection.jsx';
import ProcessSection from '../components/sections/ProcessSection.jsx';
import ProjectsShowcase from '../components/sections/ProjectsShowcase.jsx';
import SectorsMarquee from '../components/sections/SectorsMarquee.jsx';
import ServiceCard from '../components/sections/ServiceCard.jsx';
import TestimonialsSection from '../components/sections/TestimonialsSection.jsx';
import WebsiteQuizSection from '../components/sections/WebsiteQuizSection.jsx';
import WhyChooseSection from '../components/sections/WhyChooseSection.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getServices } from '../data/services.js';

const SPOTLIGHT_RADIUS = 275; // 550px diameter

export function HomePage() {
  const { lang, theme, t } = useApp();
  const heroRef = useRef(null);
  const glowRef = useRef(null);
  const gridRef = useRef(null);

  const services = useMemo(() => getServices(lang), [lang]);

  useEffect(() => {
    const heroEl = heroRef.current;
    const glowEl = glowRef.current;
    const gridEl = gridRef.current;
    if (!heroEl || !glowEl) return;

    const getCenter = () => {
      const rect = heroEl.getBoundingClientRect();
      return { x: rect.width / 2, y: rect.height / 2 };
    };

    const applyPosition = (x, y) => {
      glowEl.style.transform = `translate3d(${x - SPOTLIGHT_RADIUS}px, ${y - SPOTLIGHT_RADIUS}px, 0)`;
      if (gridEl) {
        gridEl.style.setProperty('--spot-x', `${x}px`);
        gridEl.style.setProperty('--spot-y', `${y}px`);
      }
    };

    const initialCenter = getCenter();
    applyPosition(initialCenter.x, initialCenter.y);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

    if (reducedMotion || isTouchDevice) {
      const handleStaticResize = () => {
        const c = getCenter();
        applyPosition(c.x, c.y);
      };
      window.addEventListener('resize', handleStaticResize);
      return () => window.removeEventListener('resize', handleStaticResize);
    }

    const current = { x: initialCenter.x, y: initialCenter.y };
    const target = { x: initialCenter.x, y: initialCenter.y };
    let rafId = 0;

    const handleMouseMove = (e) => {
      const rect = heroEl.getBoundingClientRect();
      target.x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      target.y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    };

    const handleMouseLeave = () => {
      const c = getCenter();
      target.x = c.x;
      target.y = c.y;
    };

    const handleResize = () => {
      const c = getCenter();
      target.x = c.x;
      target.y = c.y;
    };

    const tick = () => {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      applyPosition(current.x, current.y);
      rafId = window.requestAnimationFrame(tick);
    };

    heroEl.addEventListener('mousemove', handleMouseMove, { passive: true });
    heroEl.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      heroEl.removeEventListener('mousemove', handleMouseMove);
      heroEl.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const gridLineColor =
    theme === 'dark' ? 'rgba(56, 189, 248, 0.09)' : 'rgba(37, 99, 235, 0.12)';
  const spotlightGradient =
    theme === 'dark'
      ? 'radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(37, 99, 235, 0.09) 45%, transparent 72%)'
      : 'radial-gradient(circle, rgba(37, 99, 235, 0.16) 0%, rgba(56, 189, 248, 0.07) 45%, transparent 72%)';

  return (
    <>
      {/* HERO SECTION */}
      <section
        id="hero"
        ref={heroRef}
        aria-labelledby="home-hero-heading"
        className="relative flex min-h-[86vh] items-center justify-center overflow-hidden px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-24 lg:px-8 scroll-mt-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          <div
            ref={gridRef}
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, ${gridLineColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridLineColor} 1px, transparent 1px)`,
              backgroundSize: '44px 44px',
              maskImage:
                'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(0, 0, 0, 1) 0%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(0, 0, 0, 1) 0%, transparent 100%)',
            }}
          />
          <div
            ref={glowRef}
            className="absolute top-0 left-0 h-[550px] w-[550px] rounded-full blur-[56px] will-change-transform"
            style={{ background: spotlightGradient }}
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center text-center">
          <Reveal>
            <h1
              id="home-hero-heading"
              className="text-[clamp(2.65rem,6.4vw,5.25rem)] leading-[1.04] font-extrabold tracking-[-0.035em] rtl:tracking-normal rtl:leading-[1.16] text-slate-900 dark:text-[#F8FAFC]"
            >
              {t.hero.titleBefore}
              <span className="text-blue-600 dark:text-[#38BDF8] dark:drop-shadow-[0_0_28px_rgba(56,189,248,0.22)]">
                {t.hero.titleHighlight}
              </span>
              {t.hero.titleAfter}
            </h1>
          </Reveal>

          <Reveal delay={90}>
            <p className="mt-7 max-w-2xl text-base sm:text-xl leading-relaxed text-slate-600 dark:text-[#94A3B8]">
              {t.hero.description}
            </p>
          </Reveal>

          <div className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row">
            <Button variant="primary" to="/#contact" showArrow className="w-full sm:w-auto min-w-[230px]">
              {t.nav.cta}
            </Button>
            <Button variant="glass" to="/#services" className="w-full sm:w-auto min-w-[230px]">
              {t.hero.primaryCta}
            </Button>
          </div>

          {/* Unboxed Architectural Studio Metadata Rail: 58 Wilayas + Real Working Hours + 24h Quote */}
          <div className="mt-12 grid w-full max-w-3xl gap-y-3 border-t border-slate-200/80 pt-7 text-xs sm:text-[13px] font-medium text-slate-600 dark:border-white/10 dark:text-[#94A3B8] sm:grid-cols-3 sm:divide-x rtl:sm:divide-x-reverse sm:divide-slate-200/80 dark:sm:divide-white/10">
            <div className="flex items-center justify-center gap-2 px-3 tabular-nums">
              <MapPin size={14} strokeWidth={1.85} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
              <span>{t.businessMeta.wilayasValue}</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-3 tabular-nums">
              <Clock size={14} strokeWidth={1.85} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
              <span>{t.businessMeta.hoursValue}</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-3 tabular-nums">
              <Zap size={14} strokeWidth={1.85} className="shrink-0 text-blue-600 dark:text-[#38BDF8]" />
              <span>{t.businessMeta.responseValue}</span>
            </div>
          </div>
        </div>
      </section>

      {/* DUAL-ROW TEXT-ONLY SECTORS MARQUEE DIRECTLY BELOW HERO */}
      <SectorsMarquee />

      {/* SERVICES SECTION */}
      <ContentSection
        id="services"
        kicker={t.sections.services.name}
        title={t.sections.services.title}
        description={t.sections.services.description}
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => (
            <Reveal key={service.slug} delay={idx * 50}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </ContentSection>

      {/* PROJECTS SECTION */}
      <ContentSection
        id="projects"
        kicker={t.sections.projects.name}
        title={t.sections.projects.title}
        description={t.sections.projects.description}
      >
        <ProjectsShowcase />
      </ContentSection>

      {/* PRICING SECTION */}
      <PricingSection />

      {/* INTERACTIVE FIT QUIZ */}
      <WebsiteQuizSection />

      {/* WORK PROCESS & TERMS SECTION */}
      <ProcessSection />

      {/* WHY CHOOSE OMNIFLARE */}
      <WhyChooseSection />

      {/* CLIENT REVIEWS SECTION */}
      <TestimonialsSection />

      {/* FAQ CHAT SECTION */}
      <FaqChatBox />

      {/* CONTACT SECTION: Form + Direct Contact & Location Side-by-Side */}
      <ContentSection
        id="contact"
        kicker={t.sections.contact.name}
        title={t.sections.contact.title}
        description={t.sections.contact.description}
      >
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <Reveal className="lg:col-span-7">
            <ContactForm />
          </Reveal>
          <Reveal delay={80} className="lg:col-span-5">
            <DirectContactCard />
          </Reveal>
        </div>
      </ContentSection>
    </>
  );
}

export default HomePage;
