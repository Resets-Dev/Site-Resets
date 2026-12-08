import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gciLogo from '../../assets/showcase/gci.png';
import { RealMediaSlot } from '../../components/RealMediaSlot';
import { defaultProjects, type PortfolioProject } from '../../config/projects';
import { quotePath } from '../../config/site';
import { trackEvent } from '../../services/analytics';
import { listProjects } from '../../services/crmStore';
import { ecosystemProducts } from '../../showcase/ecosystem/products';

const ShowcaseWindow = lazy(() => import('../../showcase/ShowcaseWindow'));

export function Projects() {
  const [projects, setProjects] = useState<PortfolioProject[]>(() =>
    defaultProjects.filter((project) => project.published),
  );
  const [activeDemo, setActiveDemo] = useState<'gci' | null>(null);
  const gciTriggerRef = useRef<HTMLButtonElement>(null);
  const gciProduct = ecosystemProducts.find((item) => item.id === 'gci');

  useEffect(() => {
    let mounted = true;
    listProjects({ onlyPublished: true }).then((items) => {
      if (mounted && items.length > 0) {
        setProjects([...items].sort((a, b) => a.order - b.order));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (projects.length === 0) return null;

  return (
    <section
      id="projetos"
      className="home-section home-projects"
      aria-labelledby="projects-title"
    >
      <div className="ds-container">
        <div className="home-intro ds-grid">
          <div>
            <p className="ds-kicker home-kicker">Portfólio selecionado</p>
            <h2 id="projects-title" className="ds-heading">
              Projetos que transformam <em>ideias em soluções.</em>
            </h2>
          </div>
          <p className="ds-copy">
            Cada entrega reflete o foco da Resets em arquitetura sólida,
            clareza visual e utilidade real para o negócio do cliente.
          </p>
        </div>

        <ul className="portfolio-grid">
          {projects.map((project, index) => (
            <li key={project.id} className="portfolio-item">
              <article className="portfolio-card">
                <div className="portfolio-card__media">
                  <RealMediaSlot
                    src={project.imageUrl}
                    avifSrc={project.avifUrl}
                    alt={`${project.name} — ${project.category}`}
                    label={project.name}
                    sublabel={project.category}
                    variant="project"
                    aspect="16/10"
                    fallbackVisual={
                      project.logoKey === 'gci' ? (
                        <img
                          src={gciLogo}
                          alt="Logotipo GCI Jurídico"
                          className="portfolio-card__brand-emblem"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className="portfolio-card__monogram"
                          aria-hidden="true"
                        >
                          {project.name
                            .split(' ')
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join('')
                            .toUpperCase()}
                        </div>
                      )
                    }
                  />
                  <div className="portfolio-card__overlay-meta">
                    <span className="portfolio-card__category">
                      {project.category}
                    </span>
                    <span className="portfolio-card__index" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                </div>

                <div className="portfolio-card__content">
                  <header className="portfolio-card__header">
                    <h3>{project.name}</h3>
                    <p className="portfolio-card__summary">
                      {project.description}
                    </p>
                  </header>

                  <div className="portfolio-card__case">
                    <div className="portfolio-card__case-block">
                      <span className="portfolio-card__case-label">
                        Desafio atendido
                      </span>
                      <p>{project.problem}</p>
                    </div>
                    <div className="portfolio-card__case-block">
                      <span className="portfolio-card__case-label">
                        Solução desenvolvida
                      </span>
                      <p>{project.solution}</p>
                    </div>
                  </div>

                  {project.technologies.length > 0 && (
                    <ul
                      className="portfolio-card__tech"
                      aria-label={`Tecnologias utilizadas em ${project.name}`}
                    >
                      {project.technologies.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  )}

                  <div className="portfolio-card__actions">
                    {project.interactiveDemo === 'gci' && gciProduct && (
                      <button
                        ref={gciTriggerRef}
                        type="button"
                        className="btn btn-primary btn-glow"
                        onClick={() => {
                          trackEvent('project_demo_open', {
                            project: project.slug,
                          });
                          setActiveDemo('gci');
                        }}
                      >
                        Abrir demonstração interativa{' '}
                        <span aria-hidden="true">↗</span>
                      </button>
                    )}

                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                        onClick={() =>
                          trackEvent('project_view', {
                            project: project.slug,
                            type: 'external_demo',
                          })
                        }
                      >
                        Acessar projeto <span aria-hidden="true">↗</span>
                      </a>
                    )}

                    <Link
                      to={`${quotePath}?servico=sistemas`}
                      className="btn btn-glass"
                      onClick={() =>
                        trackEvent('quote_start', {
                          source: 'portfolio_card',
                          project: project.slug,
                        })
                      }
                    >
                      Quero um projeto assim <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>

      {activeDemo === 'gci' && gciProduct && (
        <Suspense fallback={null}>
          <ShowcaseWindow
            product={gciProduct}
            origin={gciTriggerRef}
            onClose={() => setActiveDemo(null)}
          />
        </Suspense>
      )}
    </section>
  );
}
