import { ChevronDown, Cpu, LifeBuoy, Server, ShieldCheck, Sliders, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import ContactForm from '../components/sections/ContactForm.jsx';
import ContentSection from '../components/sections/ContentSection.jsx';
import ProjectCard from '../components/sections/ProjectCard.jsx';
import ServiceCard from '../components/sections/ServiceCard.jsx';
import WhereWeAreSection from '../components/sections/WhereWeAreSection.jsx';
import Button from '../components/ui/Button.jsx';
import Link from '../components/ui/Link.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getCompanyData } from '../data/company.js';
import { getProjects } from '../data/projects.js';
import { getServices } from '../data/services.js';

const PILLAR_ICONS = {
  Sparkles,
  ShieldCheck,
  Cpu,
  Sliders,
  Server,
  LifeBuoy,
};

const SPOTLIGHT_RADIUS = 275; // 550px diameter

export function HomePage() {
  const { lang, t } = useApp();
  const heroRef = useRef(null);
  const glowRef = useRef(null);
  const gridRef = useRef(null);

  const services = useMemo(() => getServices(lang), [lang]);
  const projects = useMemo(() => getProjects(lang), [lang]);
  const company = useMemo(() => getCompanyData(lang), [lang]);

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

  return (
    <>
      {/* HERO SECTION: 85vh centered, spotlight + masked grid, Get Started + Explore Services stacked, no extra icons */}
      <section
        id="hero"
        ref={heroRef}
        aria-labelledby="home-hero-heading"
        className="relative flex min-h-[85vh] items-center justify-center overflow-hidden px-4 pt-12 pb-20 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          <div
            ref={gridRef}
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(57, 255, 20, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(57, 255, 20, 0.08) 1px, transparent 1px)',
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
            style={{
              background:
                'radial-gradient(circle, rgba(57, 255, 20, 0.22) 0%, rgba(57, 255, 20, 0.08) 45%, transparent 72%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[760px] flex-col items-center text-center">
          <h1
            id="home-hero-heading"
            className="text-[36px] leading-[1.1] font-bold sm:text-[48px] lg:text-[56px] text-[#F8FAFC]"
          >
            {t.hero.titleBefore}
            <span className="text-[#FF6A00]">{t.hero.titleHighlight}</span>
            {t.hero.titleAfter}
          </h1>

          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#94A3B8]">
            {t.hero.description}
          </p>

          <div className="mt-8 flex flex-col items-center gap-3.5">
            <Button variant="primary" to="/#contact" showArrow className="min-w-[210px]">
              {t.nav.cta}
            </Button>
            <Button variant="secondary" to="/#services" className="min-w-[210px]">
              {t.hero.primaryCta}
            </Button>
          </div>
        </div>

        <Link
          to="/#services"
          aria-label={t.hero.scrollDown}
          title={t.hero.scrollDown}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#141B19]/70 text-[#94A3B8] backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-[#39FF14]/70 hover:text-[#39FF14]"
        >
          <ChevronDown size={18} strokeWidth={1.75} />
        </Link>
      </section>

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
        <div className="grid gap-6 md:grid-cols-3">
          {projects.map((project, idx) => (
            <Reveal key={project.id} delay={idx * 60}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </ContentSection>

      {/* WHY CHOOSE OMNIFLARE */}
      <ContentSection
        id="why-omniflare"
        kicker={t.sections.why.name}
        title={t.sections.why.title}
        description={t.sections.why.description}
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {company.why.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[pillar.iconName] || Sparkles;
            return (
              <Reveal key={pillar.title} delay={idx * 50}>
                <article className="glass-card glass-card-interactive group h-full">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#141B19] text-[#39FF14] transition-colors duration-300 group-hover:border-[#39FF14]/50">
                    <Icon size={18} strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-[#F8FAFC] transition-colors duration-300 group-hover:text-[#39FF14]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                    {pillar.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </ContentSection>

      {/* WHERE WE ARE SPOT (Algeria) */}
      <WhereWeAreSection />

      {/* ABOUT US */}
      <ContentSection
        id="about"
        kicker={t.sections.about.name}
        title={t.sections.about.title}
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

      {/* CONTACT SECTION */}
      <ContentSection
        id="contact"
        kicker={t.sections.contact.name}
        title={t.sections.contact.title}
        description={t.sections.contact.description}
      >
        <Reveal className="max-w-2xl">
          <ContactForm />
        </Reveal>
      </ContentSection>
    </>
  );
}

export default HomePage;
