const navigationLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/work', label: 'Work' },
  { href: '/contact', label: 'Contact' },
]

function SiteHeader() {
  return (
    <header>
      <a href="/" aria-label="OmniFlare home">
        OmniFlare
      </a>
      <nav aria-label="Main navigation">
        <ul>
          {navigationLinks.map(({ href, label }) => (
            <li key={href}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export default SiteHeader
