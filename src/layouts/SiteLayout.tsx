import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { contact, founders, site, siteUrl } from '../config/site';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useReveal } from '../hooks/useReveal';
import {
  getGscVerificationToken,
  initAnalytics,
  trackPageView,
} from '../services/analytics';

interface SiteLayoutProps {
  variant: 'home' | 'service' | 'quote' | 'legal' | 'admin';
  title: string;
  description: string;
  canonical?: string;
  noIndex?: boolean;
  serviceName?: string;
}

function buildStructuredData(props: SiteLayoutProps) {
  const organization = {
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#localbusiness`,
    parentOrganization: { '@id': `${siteUrl}/#organization` },
    name: 'Resets Dev',
    alternateName: ['resets', site.legalName],
    url: siteUrl,
    logo: `${siteUrl}/brand/apple-touch-icon.png`,
    slogan: site.tagline,
    description:
      'Desenvolvimento de software, criação de sites profissionais, sistemas sob medida e soluções em tecnologia.',
    email: contact.email,
    telephone: '+55-92-98512-9159',
    address: {
      '@type': 'PostalAddress',
      addressLocality: contact.city,
      addressRegion: contact.region,
      addressCountry: contact.country,
    },
    areaServed: [
      { '@type': 'City', name: 'Manaus' },
      { '@type': 'State', name: 'Amazonas' },
    ],
    founder: founders.map((f) => ({
      '@type': 'Person',
      name: f.name,
      jobTitle: f.role,
      sameAs: [f.github],
    })),
    sameAs: [
      'https://www.instagram.com/resets.dev/',
      'https://github.com/Resets-Dev',
    ],
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: site.brandName,
    inLanguage: 'pt-BR',
    publisher: { '@id': `${siteUrl}/#organization` },
  };

  const graph: Record<string, unknown>[] = [organization, website];

  if (props.variant === 'service' && props.serviceName) {
    graph.push({
      '@type': 'Service',
      name: props.serviceName,
      description: props.description,
      provider: { '@id': `${siteUrl}/#organization` },
      areaServed: { '@type': 'City', name: 'Manaus' },
      url: props.canonical,
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

export function SiteLayout({
  variant,
  title,
  description,
  canonical,
  noIndex,
  serviceName,
}: SiteLayoutProps) {
  const { pathname } = useLocation();
  useReveal(pathname);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    trackPageView(pathname, title);
  }, [pathname, title]);

  const gscToken = getGscVerificationToken();
  const pageCanonical =
    canonical ?? `${siteUrl}${pathname === '/index.html' ? '/' : pathname}`;
  const structuredData =
    variant !== 'admin'
      ? buildStructuredData({
          variant,
          title,
          description,
          canonical: pageCanonical,
          noIndex,
          serviceName,
        })
      : null;

  return (
    <div
      className={
        variant === 'home'
          ? 'home-editorial'
          : `site-shell site-shell--${variant}`
      }
    >
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta
        name="robots"
        content={noIndex ? 'noindex, nofollow' : 'index, follow'}
      />
      <link rel="canonical" href={pageCanonical} />
      <meta name="geo.region" content="BR-AM" />
      <meta name="geo.placename" content="Manaus" />
      <meta property="og:locale" content="pt_BR" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.brandName} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={pageCanonical} />
      <meta
        property="og:image"
        content={`${siteUrl}/brand/apple-touch-icon.png`}
      />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {gscToken && <meta name="google-site-verification" content={gscToken} />}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredData }}
        />
      )}

      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <SiteHeader variant={variant} pathname={pathname} />
      <Outlet />
      <SiteFooter compact={variant === 'quote' || variant === 'admin'} />
    </div>
  );
}
