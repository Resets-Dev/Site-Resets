import { Link } from 'react-router-dom';
import { AboutArtwork } from './AboutArtwork';
import { quotePath } from '../../config/site';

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
            A tecnologia evolui. <em>A parceria fica.</em>
          </h2>
          <p className="ds-lead">
            Desenvolvemos sistemas e sites e cuidamos da tecnologia que faz seu
            espaço funcionar, de computadores e redes à segurança eletrônica.
            Por trás de cada solução, tem gente que escuta, planeja e acompanha
            você.
          </p>
          <Link className="btn btn-text" to={quotePath}>
            Conte o que você precisa <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <AboutArtwork />
      </div>
    </section>
  );
}
