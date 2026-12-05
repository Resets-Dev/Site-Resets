import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contact, homePath } from '../config/site';
import { emailUrl, whatsappUrl } from '../services/contact';
import { BrandMark } from './BrandMark';

const links = [
  {
    href: whatsappUrl(),
    label: contact.phone,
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
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
  },
];

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => setYear(new Date().getFullYear()), []);

  return (
    <footer>
      <div className={compact ? 'wrap footer-bottom' : 'wrap'}>
        {!compact && (
          <div className="footer-grid">
            <div>
              <Link to={homePath} className="footer-brand">
                <BrandMark className="mark" />
                RESETS
              </Link>
              <p className="mt-[.8rem] mb-0 max-w-[32ch]">
                Tecnologia que conecta e transforma, feita por gente daqui de
                Manaus.
              </p>
            </div>
            <div className="footer-contact">
              {links.map(({ href, label, icon, external }) => (
                <a
                  key={href}
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener' : undefined}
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
            </div>
          </div>
        )}
        <div className={compact ? 'contents' : 'footer-bottom'}>
          <span>
            ©{' '}
            <span id="year" suppressHydrationWarning>
              {year}
            </span>{' '}
            Resets Informática
          </span>
          <span>Manaus, AM</span>
        </div>
      </div>
    </footer>
  );
}
