import { useEffect } from 'react';
import { useApp } from '../../context/AppContext.jsx';

function resolveRouteKey(path) {
  if (path === '/') return 'home';
  if (path === '/services') return 'services';
  if (path === '/projects' || path === '/work') return 'projects';
  if (path === '/terms') return 'terms';
  if (path === '/contact') return 'contact';
  if (path === '/track') return 'track';
  return 'notFound';
}

function setMetaTag(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function PageMetadata() {
  const { path, t } = useApp();

  useEffect(() => {
    const routeKey = resolveRouteKey(path);
    const meta = t.seo?.[routeKey] || t.seo?.home;
    if (!meta) return;

    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    setCanonicalLink(canonicalUrl);
    setMetaTag('property', 'og:url', canonicalUrl);
  }, [path, t]);

  return null;
}

export default PageMetadata;
