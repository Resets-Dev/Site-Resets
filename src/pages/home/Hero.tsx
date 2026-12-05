import { Link } from 'react-router-dom';
import { HeroArtwork } from './HeroArtwork';
import { quotePath } from '../../config/site';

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
              Resets Informática · Manaus, AM
            </p>
            <h1 id="hero-title">
              Tecnologia para o que <em>precisa funcionar.</em>
            </h1>
            <p className="ds-lead">
              Se o seu sistema trava, a sua rede cai ou o computador não aguenta
              o dia a dia, a gente resolve. Sem enrolação e cumprindo prazos de
              verdade.
            </p>
            <div className="home-actions">
              <Link to={quotePath} className="btn btn-primary btn-glow">
                Montar meu pedido <span aria-hidden="true">↗</span>
              </Link>
              <a href="#servicos" className="btn btn-glass">
                Ver serviços <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
        <div className="home-hero__line">
          <p>Do digital ao seu espaço.</p>
          <a href="#servicos" className="ds-link">
            Explore as soluções <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
