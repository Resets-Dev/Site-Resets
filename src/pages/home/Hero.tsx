import { Link } from 'react-router-dom';
import { services, serviceKeys } from '../../config/services';
import { quotePath, site } from '../../config/site';
import { trackEvent } from '../../services/analytics';
import { HeroArtwork } from './HeroArtwork';

export function Hero() {
  return (
    <section className="home-hero" id="home" aria-labelledby="hero-title">
      <div className="home-hero__atmosphere" aria-hidden="true">
        <div className="home-hero__orb home-hero__orb--primary" />
        <div className="home-hero__orb home-hero__orb--secondary" />
        <div className="home-hero__grid-floor" />
        <div className="home-hero__spotlight" />
      </div>
      <div className="ds-container home-hero__inner">
        <div className="home-hero__stage">
          <HeroArtwork />
          <div className="home-hero__copy">
            <p className="ds-kicker home-kicker home-hero__pill">
              <span className="home-hero__pill-dot" aria-hidden="true" />
              Resets · Tecnologia Empresarial · Manaus, AM
            </p>
            <h1 id="hero-title">
              Sua empresa merece uma tecnologia que{' '}
              <em>acompanha seu crescimento.</em>
            </h1>
            <p className="ds-lead">
              Desenvolvemos sistemas, criamos experiências digitais e
              estruturamos a tecnologia que mantém sua empresa funcionando.
            </p>
            <div className="home-actions">
              <Link
                to={quotePath}
                className="btn btn-primary btn-glow"
                onClick={() => trackEvent('quote_start', { source: 'hero_cta' })}
              >
                Solicitar orçamento <span aria-hidden="true">↗</span>
              </Link>
              <a
                href="#projetos"
                className="btn btn-glass"
                onClick={() =>
                  trackEvent('project_view', { source: 'hero_projects_cta' })
                }
              >
                Conhecer projetos <span aria-hidden="true">↓</span>
              </a>
            </div>
            <ul
              className="home-hero__areas"
              aria-label="Principais áreas de atuação da Resets"
            >
              {serviceKeys.map((key) => (
                <li key={key}>
                  <Link
                    to={services[key].path}
                    className="home-hero__area-chip"
                    onClick={() =>
                      trackEvent('service_interact', {
                        service: key,
                        source: 'hero_chip',
                      })
                    }
                  >
                    <span className="home-hero__area-dot" aria-hidden="true" />
                    {services[key].name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="home-hero__line">
          <p>{site.tagline}</p>
          <a href="#servicos" className="ds-link">
            Explorar soluções <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
