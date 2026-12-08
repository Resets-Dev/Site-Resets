import { Link } from 'react-router-dom';
import { contact, quotePath } from '../../config/site';
import { trackEvent } from '../../services/analytics';
import { emailUrl, whatsappUrl } from '../../services/contact';

export function Contact() {
  return (
    <section
      id="contato"
      className="home-section home-contact"
      aria-labelledby="contact-title"
    >
      <div className="ds-container">
        <div className="home-contact__stage">
          <div className="home-contact__glow" aria-hidden="true" />
          <div className="ds-grid home-contact__grid">
            <div className="home-contact__copy">
              <p className="ds-kicker home-kicker">Solicite um orçamento</p>
              <h2 className="ds-heading" id="contact-title">
                Vamos estruturar o próximo <em>passo da sua empresa.</em>
              </h2>
              <p className="ds-lead home-contact__subtitle">
                Conte o desafio tecnológico do seu negócio. A equipe da Resets
                analisa seu cenário e apresenta uma proposta objetiva.
              </p>
            </div>
            <div className="home-contact__actions">
              <div className="home-contact__cta-row">
                <Link
                  to={quotePath}
                  className="btn btn-primary btn-glow"
                  onClick={() =>
                    trackEvent('quote_start', { source: 'contact_stage_cta' })
                  }
                >
                  Solicitar orçamento guiado <span aria-hidden="true">↗</span>
                </Link>
                <a
                  className="btn btn-glass"
                  href={whatsappUrl(contact.introMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('whatsapp_click', { source: 'contact_stage' })
                  }
                >
                  Conversar no WhatsApp <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className="home-contact__channels">
                <a className="home-contact__chip" href={emailUrl}>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                  <span>{contact.email}</span>
                </a>
                <a
                  className="home-contact__chip"
                  href={contact.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.2" cy="6.8" r="1" />
                  </svg>
                  <span>{contact.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
