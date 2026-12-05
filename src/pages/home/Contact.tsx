import { Link } from 'react-router-dom';
import { quotePath, contact } from '../../config/site';
import { emailUrl, whatsappUrl } from '../../services/contact';

export function Contact() {
  return (
    <section
      id="contato"
      className="home-section home-contact"
      aria-labelledby="contact-title"
    >
      <div className="ds-container ds-grid home-contact__grid">
        <div className="home-contact__copy">
          <p className="ds-kicker home-kicker">Solicite um orçamento</p>
          <h2 className="ds-heading" id="contact-title">
            Sua ideia. <em>Nossa próxima conversa.</em>
          </h2>
        </div>
        <div className="home-contact__actions">
          <p className="ds-copy">
            Um site novo, um sistema sob medida ou a tecnologia do seu espaço.
            Conta para a gente.
          </p>
          <Link to={quotePath} className="btn btn-primary">
            Montar meu pedido <span aria-hidden="true">↗</span>
          </Link>
          <a
            className="ds-link"
            href={whatsappUrl(contact.introMessage)}
            target="_blank"
            rel="noopener"
          >
            Conversar no WhatsApp <span aria-hidden="true">↗</span>
          </a>
          <a className="ds-link" href={emailUrl}>
            {contact.email}
          </a>
        </div>
      </div>
    </section>
  );
}
