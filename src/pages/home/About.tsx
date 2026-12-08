import { Link } from 'react-router-dom';
import { quotePath, site } from '../../config/site';
import { trackEvent } from '../../services/analytics';
import { AboutArtwork } from './AboutArtwork';

const pillars = [
  ['Atuação local', 'Manaus e região'],
  ['Escopo sob medida', 'Sistemas & Infraestrutura'],
  ['Parceria contínua', 'Atendimento consultivo'],
];

export function About() {
  return (
    <section
      id="sobre"
      className="home-section home-about"
      aria-labelledby="story-title"
    >
      <div className="ds-container ds-grid home-about__grid">
        <div className="home-about__copy">
          <p className="ds-kicker home-kicker">Sobre a Resets</p>
          <h2 className="ds-heading" id="story-title">
            Tecnologia inteligente para <em>negócios em evolução.</em>
          </h2>
          <p className="home-about__subheadline">{site.tagline}</p>
          <p className="ds-lead">
            Unimos desenvolvimento de sistemas, presença digital, hardware,
            redes, servidores e segurança eletrônica para estruturar empresas e
            empreendedores com confiabilidade e visão de longo prazo.
          </p>
          <ul className="home-about__pillars" aria-label="Pilares da Resets">
            {pillars.map(([label, value]) => (
              <li key={label} className="home-about__pillar">
                <span>{label}</span>
                <strong>{value}</strong>
              </li>
            ))}
          </ul>
          <Link
            className="btn btn-glass"
            to={quotePath}
            onClick={() => trackEvent('quote_start', { source: 'about_cta' })}
          >
            Solicitar diagnóstico do projeto <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <AboutArtwork />
      </div>
    </section>
  );
}
