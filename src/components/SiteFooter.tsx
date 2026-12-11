import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { services, serviceKeys } from '../config/services';
import {
  companySocialLinks,
  contact,
  homePath,
  privacyPath,
  quotePath,
  site,
} from '../config/site';
import { trackEvent } from '../services/analytics';
import { emailUrl, whatsappUrl } from '../services/contact';
import { BrandMark } from './BrandMark';

const companyLinks = [
  { to: `${homePath}#projetos`, label: 'Projetos' },
  { to: `${homePath}#fundadores`, label: 'Fundadores' },
  { to: `${homePath}#equipe`, label: 'Equipe e estrutura' },
  { to: `${homePath}#sobre`, label: 'Sobre a empresa' },
  { to: quotePath, label: 'Solicitar orçamento' },
  { to: privacyPath, label: 'Política de privacidade' },
];

const contactLinks = [
  {
    href: whatsappUrl(contact.introMessage),
    label: contact.phone,
    kind: 'whatsapp' as const,
    icon: (
      <>
        <path d="M4 20l1.4-4.2A8 8 0 1 1 9.5 19L4 20z" />
        <path d="M9 10c0 3 2 5 5 5" />
      </>
    ),
    external: true,
  },
  {
    href: contact.instagram,
    label: contact.instagramHandle,
    kind: 'instagram' as const,
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" />
      </>
    ),
    external: true,
  },
  {
    href: emailUrl,
    label: contact.email,
    kind: 'email' as const,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
  },
  {
    href: companySocialLinks.linkedin,
    label: 'LinkedIn',
    kind: 'linkedin' as const,
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 11v5m0-8v.1m4 8v-5m0 2a2 2 0 0 1 4 0v3" strokeLinecap="round" />
      </>
    ),
    external: true,
  },
  {
    href: companySocialLinks.facebook,
    label: 'Facebook',
    kind: 'facebook' as const,
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M13 21V11a3 3 0 0 1 3-3m-6 5h6" strokeLinecap="round" />
      </>
    ),
    external: true,
  },
];

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => setYear(new Date().getFullYear()), []);

  return (
    <footer className="site-footer">
      <div className={compact ? 'wrap footer-bottom' : 'wrap'}>
        {!compact && (
          <div className="footer-grid footer-grid--full">
            <div className="footer-identity">
              <Link to={homePath} className="footer-brand">
                <BrandMark className="mark" />
                RESETS
              </Link>
              <p className="footer-tagline">{site.tagline}</p>
              <p className="footer-subcopy">
                Desenvolvimento de sistemas, criação de sites, hardware, redes,
                servidores e segurança eletrônica para empresas e
                empreendedores.
              </p>
            </div>

            <nav className="footer-nav" aria-label="Serviços da Resets">
              <p className="footer-col-title">Serviços</p>
              <ul>
                {serviceKeys.map((key) => (
                  <li key={key}>
                    <Link to={services[key].path}>{services[key].name}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="footer-nav" aria-label="Institucional">
              <p className="footer-col-title">Empresa</p>
              <ul>
                {companyLinks.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="footer-contact">
              <p className="footer-col-title">Contato</p>
              {contactLinks.map(({ href, label, icon, external, kind }) => (
                <a
                  key={href}
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  onClick={() => {
                    if (kind === 'whatsapp') {
                      trackEvent('whatsapp_click', { source: 'footer' });
                    }
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    {icon}
                  </svg>
                  {label}
                </a>
              ))}
              <p className="footer-location-note">{site.location}</p>
            </div>
          </div>
        )}
        <div className={compact ? 'contents' : 'footer-bottom'}>
          <span>
            ©{' '}
            <span id="year" suppressHydrationWarning>
              {year}
            </span>{' '}
            {site.brandName} ({site.legalName}). Todos os direitos reservados.
          </span>
          <div className="footer-bottom-links">
            <Link to={privacyPath}>Política de privacidade</Link>
            <span aria-hidden="true">·</span>
            <span className="footer-location">{site.location}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
