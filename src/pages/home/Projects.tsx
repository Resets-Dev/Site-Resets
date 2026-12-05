type SelectedProject = {
  title: string;
  description: string;
  url: string;
  image: { src: string; alt: string; width: number; height: number };
};

// Insira aqui apenas projetos reais autorizados para publicação.
const selectedProjects: readonly SelectedProject[] = [];

export function Projects() {
  if (selectedProjects.length === 0) return null;

  return (
    <section
      id="projetos"
      className="home-section home-projects"
      aria-labelledby="projects-title"
    >
      <div className="ds-container">
        <h2 id="projects-title" className="ds-heading">
          Projetos selecionados.
        </h2>
        <ul className="home-projects__list ds-grid">
          {selectedProjects.map(({ title, description, url, image }) => (
            <li key={url}>
              <article>
                <img {...image} loading="lazy" />
                <h3>
                  <a className="ds-link" href={url}>
                    {title}
                  </a>
                </h3>
                <p className="ds-copy">{description}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
