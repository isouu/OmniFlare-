import ContentSection from '../components/sections/ContentSection.jsx'

function ServicesPage() {
  return (
    <>
      <h1>Services</h1>
      <p>Placeholder introduction to the services offered by OmniFlare.</p>
      <ContentSection id="service-one" title="Service One">
        <p>Placeholder description for this service.</p>
      </ContentSection>
      <ContentSection id="service-two" title="Service Two">
        <p>Placeholder description for this service.</p>
      </ContentSection>
      <ContentSection id="service-three" title="Service Three">
        <p>Placeholder description for this service.</p>
      </ContentSection>
      <ContentSection id="process" title="How We Work">
        <p>Placeholder content describing the service process.</p>
      </ContentSection>
    </>
  )
}

export default ServicesPage
