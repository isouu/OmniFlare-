import ContentSection from '../components/sections/ContentSection.jsx';
import ServiceCard from '../components/sections/ServiceCard.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getServices } from '../data/services.js';

export function ServicesPage() {
  const { lang, t } = useApp();
  const services = getServices(lang);

  return (
    <ContentSection
      id="services"
      kicker={t.sections.services.name}
      title={t.sections.services.title}
      description={t.sections.services.description}
      className="pt-12"
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service, idx) => (
          <Reveal key={service.slug} delay={idx * 50}>
            <ServiceCard service={service} />
          </Reveal>
        ))}
      </div>
    </ContentSection>
  );
}

export default ServicesPage;
