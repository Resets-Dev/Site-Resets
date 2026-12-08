import { Link } from 'react-router-dom';
import { RealMediaSlot } from '../../components/RealMediaSlot';
import { ServiceIcon } from '../../components/ServiceIcon';
import { mediaCatalog } from '../../config/media';
import { services, serviceKeys } from '../../config/services';
import { quotePath } from '../../config/site';
import { trackEvent } from '../../services/analytics';
import { GciService } from './GciService';

export function Services() {
  return (
    <section
      id="servicos"
      className="home-section home-services"
      aria-labelledby="services-title"
    >
      <div className="ds-container">
        <div className="home-intro ds-grid">
          <div>
            <p className="ds-kicker home-kicker">Áreas de atuação</p>
            <h2 className="ds-heading" id="services-title">
              Soluções completas para <em>sua operação.</em>
            </h2>
          </div>
          <p className="ds-copy">
            Integramos desenvolvimento digital, estações de trabalho,
            conectividade empresarial e segurança eletrônica sob uma única
            parceria técnica.
          </p>
        </div>

        <ul className="home-service-list">
          {serviceKeys.map((key, index) => {
            const service = services[key];
            const media = mediaCatalog.services[service.mediaKey];

            const cardContent = (
              <>
                <span
                  className={`home-service-card__motif home-service-card__motif--${key}`}
                  aria-hidden="true"
                />

                <div className="home-service-card__media">
                  <RealMediaSlot
                    src={media.src}
                    avifSrc={media.avifSrc}
                    alt={media.alt}
                    label={service.name}
                    sublabel={service.tag}
                    variant="service"
                    aspect="16/10"
                    fallbackVisual={
                      <span
                        className="media-slot__icon-badge"
                        aria-hidden="true"
                      >
                        <ServiceIcon service={key} size={28} />
                      </span>
                    }
                  />
                  <span className="home-service-card__badge-float">
                    <span>0{index + 1}</span>
                    <span>{service.tag}</span>
                  </span>
                </div>

                <div className="home-service-card__body">
                  <div className="home-service-card__title-row">
                    <span className="home-service-link__icon" aria-hidden="true">
                      <ServiceIcon service={key} size={22} />
                    </span>
                    <h3>{service.name}</h3>
                  </div>

                  <p className="home-service-card__desc">{service.summary}</p>

                  <div className="home-service-card__columns">
                    <div className="home-service-card__group">
                      <p className="home-service-card__group-title">
                        Soluções oferecidas
                      </p>
                      <ul className="home-service-card__chips">
                        {service.solutions.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="home-service-card__group">
                      <p className="home-service-card__group-title">
                        Benefícios diretos
                      </p>
                      <ul className="home-service-card__benefits">
                        {service.benefits.map((benefit) => (
                          <li key={benefit}>
                            <span
                              className="home-service-card__check"
                              aria-hidden="true"
                            >
                              ✓
                            </span>
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="home-service-card__foot">
                  <Link
                    to={`${quotePath}?servico=${key}`}
                    className="btn btn-primary home-service-card__cta"
                    onClick={() =>
                      trackEvent('quote_start', {
                        source: 'service_card',
                        service: key,
                      })
                    }
                  >
                    Solicitar orçamento <span aria-hidden="true">↗</span>
                  </Link>
                  <Link
                    to={service.path}
                    className="home-service-card__details-link"
                    onClick={() =>
                      trackEvent('service_interact', {
                        service: key,
                        source: 'service_details_link',
                      })
                    }
                  >
                    <span>Ver detalhes</span>
                    <span className="home-service-link__arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </div>
              </>
            );

            return key === 'sistemas' ? (
              <GciService key={key} url={service.path}>
                {cardContent}
              </GciService>
            ) : (
              <li key={key} className="home-service-item">
                <article
                  className="home-service-link"
                  data-service={key}
                >
                  {cardContent}
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
