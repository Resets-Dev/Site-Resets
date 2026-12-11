import { FounderInstagramLink } from '../../components/FounderInstagramLink';
import { RealMediaSlot } from '../../components/RealMediaSlot';
import { hasRealMedia, mediaCatalog } from '../../config/media';
import { founders } from '../../config/site';

export function Founders() {
  const togetherMedia = mediaCatalog.founders.together;
  const hasTogetherPhoto = hasRealMedia(togetherMedia.src);

  return (
    <section
      id="fundadores"
      className="home-section home-founders"
      aria-labelledby="founders-title"
    >
      <div className="ds-container">
        <div className="home-intro ds-grid">
          <div>
            <p className="ds-kicker home-kicker">Quem constrói a Resets</p>
            <h2 className="ds-heading" id="founders-title">
              Por trás da tecnologia, <em>existem pessoas.</em>
            </h2>
          </div>
          <p className="ds-copy">
            A Resets é construída por pessoas que acreditam no potencial da
            tecnologia para transformar negócios. Nosso propósito é desenvolver
            soluções inteligentes, aproximando empresas da inovação e criando
            experiências tecnológicas que geram valor.
          </p>
        </div>

        <div className="founders-grid">
          {founders.map((founder) => {
            const media = mediaCatalog.founders[founder.mediaKey];
            const initials = founder.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <article key={founder.id} className="founder-card">
                <div className="founder-card__portrait">
                  <RealMediaSlot
                    src={media.src}
                    avifSrc={media.avifSrc}
                    alt={media.alt}
                    label={founder.name}
                    sublabel={founder.role}
                    variant="founder"
                    aspect="4/5"
                    fallbackVisual={
                      <span
                        className="founder-card__monogram"
                        aria-hidden="true"
                      >
                        {initials}
                      </span>
                    }
                  />
                  <FounderInstagramLink name={founder.name} href={founder.instagram} />
                </div>
                <div className="founder-card__body">
                  <span className="founder-card__role">{founder.role}</span>
                  <h3>{founder.name}</h3>
                  <p className="founder-card__education">{founder.education}</p>
                  <p className="ds-copy">{founder.bio}</p>
                  <ul
                    className="founder-card__skills"
                    aria-label={`Principais competências de ${founder.name}`}
                  >
                    {founder.specialties.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                  <div className="founder-card__meta-foot">
                    <p className="founder-card__focus">{founder.focus}</p>
                    <a
                      href={founder.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="founder-card__link"
                    >
                      GitHub ↗
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div
          className={
            hasTogetherPhoto
              ? 'founders-together founders-together--photo'
              : 'founders-together'
          }
        >
          <div className="founders-together__media">
            <RealMediaSlot
              src={togetherMedia.src}
              avifSrc={togetherMedia.avifSrc}
              alt={togetherMedia.alt}
              label="Pedro Lins & Marcos Gusttavo"
              sublabel="Cofundadores da Resets · Manaus, AM"
              variant="founder"
              aspect="21/9"
              fallbackVisual={
                <div className="founders-together__sigil" aria-hidden="true">
                  <span>PL</span>
                  <span className="founders-together__amp">&amp;</span>
                  <span>MG</span>
                </div>
              }
            />
          </div>
          <div className="founders-together__note">
            <p className="ds-kicker home-kicker">Liderança próxima</p>
            <p className="ds-copy">
              Cada projeto conta com acompanhamento direto dos fundadores — da
              arquitetura inicial à entrega em operação.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
