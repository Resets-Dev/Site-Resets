import { Link } from 'react-router-dom';
import { AboutArtwork } from './AboutArtwork';
import { quotePath } from '../../config/site';

const pillars = [
  ['Atuação local', 'Manaus, AM'],
  ['Escopo real', 'Projetos sob medida'],
  ['Parceria contínua', 'Atendimento direto'],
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
            Tecnologia que conecta <em>e transforma.</em>
          </h2>
          <p className="home-about__subheadline">
            A tecnologia evolui. A parceria fica.
          </p>
          <p className="ds-lead">
            Desenvolvemos sistemas e sites e cuidamos da tecnologia que faz seu
            espaço funcionar, de computadores e redes à segurança eletrônica.
            Por trás de cada solução, tem gente que escuta, planeja e acompanha
            você.
          </p>
          <ul className="home-about__pillars" aria-label="Pilares da Resets">
            {pillars.map(([label, value]) => (
              <li key={label} className="home-about__pillar">
                <span>{label}</span>
                <strong>{value}</strong>
              </li>
            ))}
          </ul>
          <Link className="btn btn-glass" to={quotePath}>
            Conte o que você precisa <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <AboutArtwork />
      </div>
    </section>
  );
}
