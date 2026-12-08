import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { quotePath } from '../../config/site';
import {
  defaultTestimonials,
  type ClientTestimonial,
} from '../../config/testimonials';
import { trackEvent } from '../../services/analytics';
import { whatsappUrl } from '../../services/contact';
import { listTestimonials } from '../../services/crmStore';

export function Testimonials() {
  const [items, setItems] = useState<ClientTestimonial[]>(() =>
    defaultTestimonials.filter((item) => item.published),
  );

  useEffect(() => {
    let mounted = true;
    listTestimonials({ onlyPublished: true }).then((loaded) => {
      if (mounted) setItems(loaded);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      id="depoimentos"
      className="home-section home-testimonials"
      aria-labelledby="testimonials-title"
    >
      <div className="ds-container">
        <div className="home-intro ds-grid">
          <div>
            <p className="ds-kicker home-kicker">Prova social &amp; confiança</p>
            <h2 className="ds-heading" id="testimonials-title">
              Relacionamento construído <em>em cada entrega.</em>
            </h2>
          </div>
          <p className="ds-copy">
            Valorizamos transparência real: publicamos exclusivamente
            avaliações autorizadas por clientes atendidos pela Resets.
          </p>
        </div>

        {items.length > 0 ? (
          <ul className="testimonials-grid">
            {items.map((item) => (
              <li key={item.id} className="testimonial-card">
                <blockquote className="testimonial-card__quote">
                  “{item.quote}”
                </blockquote>
                <footer className="testimonial-card__footer">
                  <div className="testimonial-card__author">
                    {item.photoUrl ? (
                      <img
                        src={item.photoUrl}
                        alt={item.clientName}
                        className="testimonial-card__avatar"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span
                        className="testimonial-card__avatar-fallback"
                        aria-hidden="true"
                      >
                        {item.clientName
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                    )}
                    <div>
                      <cite className="testimonial-card__name">
                        {item.clientName}
                      </cite>
                      <span className="testimonial-card__company">
                        {item.company}
                      </span>
                    </div>
                  </div>
                  {item.externalRatingLabel && (
                    item.externalRatingUrl ? (
                      <a
                        href={item.externalRatingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="testimonial-card__badge"
                      >
                        {item.externalRatingLabel} ↗
                      </a>
                    ) : (
                      <span className="testimonial-card__badge">
                        {item.externalRatingLabel}
                      </span>
                    )
                  )}
                </footer>
              </li>
            ))}
          </ul>
        ) : (
          <div className="testimonials-empty">
            <div className="testimonials-empty__copy">
              <p className="ds-kicker home-kicker">
                Avaliações verificadas em atualização
              </p>
              <h3>Sem depoimentos fictícios. Apenas relatos reais.</h3>
              <p className="ds-copy">
                Este espaço está estruturado para exibir avaliações autorizadas
                de clientes e referências externas conforme novos projetos são
                concluídos. Já realizou um projeto com a Resets? Envie seu
                depoimento pelo nosso canal oficial.
              </p>
            </div>
            <div className="testimonials-empty__actions">
              <a
                href={whatsappUrl(
                  'Olá! Sou cliente da Resets e gostaria de enviar uma avaliação sobre o projeto.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-glass"
                onClick={() =>
                  trackEvent('whatsapp_click', {
                    source: 'testimonials_submit_review',
                  })
                }
              >
                Enviar avaliação pelo WhatsApp ↗
              </a>
              <Link
                to={quotePath}
                className="btn btn-primary"
                onClick={() =>
                  trackEvent('quote_start', { source: 'testimonials_cta' })
                }
              >
                Iniciar meu projeto ↗
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
