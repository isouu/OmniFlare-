import ContactForm from '../components/sections/ContactForm.jsx';
import ContentSection from '../components/sections/ContentSection.jsx';
import WhereWeAreSection from '../components/sections/WhereWeAreSection.jsx';
import { useApp } from '../context/AppContext.jsx';

export function ContactPage() {
  const { t } = useApp();

  return (
    <>
      <ContentSection
        id="contact"
        kicker={t.sections.contact.name}
        title={t.sections.contact.title}
        description={t.sections.contact.description}
        className="pt-12"
      >
        <div className="max-w-2xl">
          <ContactForm />
        </div>
      </ContentSection>

      <WhereWeAreSection />
    </>
  );
}

export default ContactPage;
