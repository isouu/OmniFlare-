import ContentSection from '../components/sections/ContentSection.jsx'

function AboutPage() {
  return (
    <>
      <h1>About OmniFlare</h1>
      <ContentSection id="company" title="Our Company">
        <p>Placeholder content about the company.</p>
      </ContentSection>
      <ContentSection id="mission" title="Our Mission">
        <p>Placeholder content about our mission.</p>
      </ContentSection>
      <ContentSection id="values" title="Our Values">
        <p>Placeholder content about our values.</p>
      </ContentSection>
      <ContentSection id="team" title="Our Team">
        <p>Placeholder content introducing the team.</p>
      </ContentSection>
    </>
  )
}

export default AboutPage
