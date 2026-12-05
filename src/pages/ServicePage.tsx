import { Link } from 'react-router-dom';
import { services, type ServiceKey } from '../config/services';
import { homePath, quotePath } from '../config/site';
import { emailUrl, whatsappUrl } from '../services/contact';
import { ServiceHeading } from '../components/ServiceHeading';
import { ServiceIcon } from '../components/ServiceIcon';

export function ServicePage({ serviceKey }: { serviceKey: ServiceKey }) {
  const service = services[serviceKey];

  return (
    <main>
      <section className="page-hero">
        <div className="dot-corner" aria-hidden="true" />
        <div className="wrap">
          <div className="breadcrumb">
            <Link to={homePath}>Home</Link>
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
              className="btn btn-primary"
            >
              Pedir orçamento
            </Link>
          </div>
        </div>
      </section>
      <section>
        <div className="wrap">
          <div className="section-head reveal">
            <h2>O que está incluso</h2>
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
            <a
              href={whatsappUrl()}
              className="btn btn-primary"
              target="_blank"
              rel="noopener"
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
  );
}
