import ContactForm from '../components/sections/ContactForm.jsx';
import ContentSection from '../components/sections/ContentSection.jsx';
import DirectContactCard from '../components/sections/DirectContactCard.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';

export function ContactPage() {
  const { t } = useApp();

  return (
    <ContentSection
      id="contact"
      kicker={t.sections.contact.name}
      title={t.sections.contact.title}
      description={t.sections.contact.description}
      className="pt-12"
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
  );
}

export default ContactPage;
