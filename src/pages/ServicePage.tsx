import { Link } from 'react-router-dom';
import { FloatingContact } from '../components/FloatingContact';
import { RealMediaSlot } from '../components/RealMediaSlot';
import { ServiceHeading } from '../components/ServiceHeading';
import { ServiceIcon } from '../components/ServiceIcon';
import { mediaCatalog } from '../config/media';
import { services, type ServiceKey } from '../config/services';
import { homePath, quotePath } from '../config/site';
import { trackEvent } from '../services/analytics';
import { emailUrl, whatsappUrl } from '../services/contact';

export function ServicePage({ serviceKey }: { serviceKey: ServiceKey }) {
  const service = services[serviceKey];
  const media = mediaCatalog.services[service.mediaKey];
  const contextMsg = `Olá! Gostaria de conversar sobre ${service.name} para minha empresa.`;

  return (
    <>
      <main id="conteudo" tabIndex={-1}>
        <section className="page-hero">
          <div className="dot-corner" aria-hidden="true" />
          <div className="wrap page-hero__grid">
            <div className="page-hero__copy">
              <div className="breadcrumb">
                <Link to={homePath}>Início</Link>
                <span className="sep">/</span>
                <Link to={homePath + '#servicos'}>Serviços</Link>
                <span className="sep">/</span>
                {service.name}
              </div>
              <div className="page-hero-icon">
                <ServiceIcon service={serviceKey} />
              </div>
              <ServiceHeading title={service.name} />
              <p className="lead">{service.lead}</p>
              <div className="hero-actions">
                <Link
                  to={quotePath + '?servico=' + serviceKey}
                  className="btn btn-primary btn-glow"
                  onClick={() =>
                    trackEvent('quote_start', {
                      source: 'service_page_hero',
                      service: serviceKey,
                    })
                  }
                >
                  Solicitar orçamento <span aria-hidden="true">↗</span>
                </Link>
                <a
                  href={whatsappUrl(contextMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-glass"
                  onClick={() =>
                    trackEvent('whatsapp_click', {
                      source: 'service_page_hero',
                      service: serviceKey,
                    })
                  }
                >
                  Falar no WhatsApp
                </a>
              </div>
            </div>

            <div className="page-hero__media">
              <RealMediaSlot
                src={media.src}
                avifSrc={media.avifSrc}
                alt={media.alt}
                label={service.name}
                sublabel={service.tag}
                variant="service"
                aspect="16/10"
                priority
                fallbackVisual={
                  <span className="media-slot__icon-badge" aria-hidden="true">
                    <ServiceIcon service={serviceKey} size={32} />
                  </span>
                }
              />
            </div>
          </div>
        </section>

        <section>
          <div className="wrap">
            <div className="section-head reveal">
              <h2>O que entregamos</h2>
              <p>{service.includedIntro}</p>
            </div>
            <ul className="checklist reveal">
              {service.included.map((item) => (
                <li key={item}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>{' '}
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <div className="wrap">
            <div className="section-head reveal">
              <h2>Como funciona</h2>
              <p>{service.processIntro}</p>
            </div>
            <ol className="steps reveal">
              {service.steps.map(([title, content]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{content}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section>
          <div className="wrap">
            <div className="section-head reveal">
              <h2>Perguntas frequentes</h2>
            </div>
            <div className="faq-list reveal">
              {service.faq.map(([question, answer]) => (
                <details
                  key={question}
                  className="faq-item"
                  name={'faq-' + serviceKey}
                >
                  <summary>
                    {question}
                    <svg
                      className="chev"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="wrap reveal">
            <h2>{service.cta[0]}</h2>
            <p>{service.cta[1]}</p>
            <div className="hero-actions">
              <Link
                to={quotePath + '?servico=' + serviceKey}
                className="btn btn-primary btn-glow"
                onClick={() =>
                  trackEvent('quote_start', {
                    source: 'service_page_cta',
                    service: serviceKey,
                  })
                }
              >
                Montar orçamento guiado
              </Link>
              <a
                href={whatsappUrl(contextMsg)}
                className="btn btn-glass"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('whatsapp_click', {
                    source: 'service_page_cta',
                    service: serviceKey,
                  })
                }
              >
                Chamar no WhatsApp
              </a>
              <a href={emailUrl} className="btn btn-ghost">
                Enviar e-mail
              </a>
            </div>
          </div>
        </section>
      </main>
      <FloatingContact
        contextMessage={contextMsg}
        contextLabel={`Orçar ${service.name}`}
        source={`floating_${serviceKey}`}
      />
    </>
  );
}
