import ContentSection from '../components/sections/ContentSection.jsx'

function HomePage() {
  return (
    <>
      <section aria-labelledby="home-heading">
        <h1 id="home-heading">OmniFlare</h1>
        <p>Homepage introduction placeholder.</p>
      </section>

      <ContentSection id="overview" title="Overview">
        <p>Placeholder content for an overview of OmniFlare.</p>
      </ContentSection>

      <ContentSection id="services-preview" title="Services">
        <p>Placeholder content introducing our services.</p>
        <p>
          <a href="/services">Explore services</a>
        </p>
      </ContentSection>

      <ContentSection id="work-preview" title="Selected Work">
        <p>Placeholder content introducing selected work.</p>
        <p>
          <a href="/work">View our work</a>
        </p>
      </ContentSection>

      <ContentSection id="contact-callout" title="Get in Touch">
        <p>Placeholder content inviting visitors to contact us.</p>
        <p>
          <a href="/contact">Contact OmniFlare</a>
        </p>
      </ContentSection>
    </>
  )
}

export default HomePage
