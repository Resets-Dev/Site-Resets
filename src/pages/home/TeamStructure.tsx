import { RealMediaSlot } from '../../components/RealMediaSlot';
import { mediaCatalog } from '../../config/media';

const workCells = [
  {
    code: '01',
    name: 'Desenvolvimento',
    description:
      'Concepção, interface e engenharia de sistemas web, sites institucionais, aplicações e automações integradas ao negócio.',
  },
  {
    code: '02',
    name: 'Infraestrutura',
    description:
      'Estruturação física e lógica de redes corporativas, cabeamento, servidores, estações de trabalho e segurança eletrônica.',
  },
  {
    code: '03',
    name: 'Suporte',
    description:
      'Diagnóstico técnico, manutenção preventiva e corretiva para preservar estabilidade e continuidade das operações.',
  },
  {
    code: '04',
    name: 'Atendimento',
    description:
      'Comunicação direta, escopo transparente e acompanhamento contínuo para alinhar prioridades em cada etapa do projeto.',
  },
] as const;

export function TeamStructure() {
  const media = mediaCatalog.team.workspace;

  return (
    <section
      id="equipe"
      className="home-section home-team"
      aria-labelledby="team-title"
    >
      <div className="ds-container">
        <div className="home-intro ds-grid">
          <div>
            <p className="ds-kicker home-kicker">Estrutura de trabalho</p>
            <h2 className="ds-heading" id="team-title">
              Uma equipe por trás de <em>cada solução.</em>
            </h2>
          </div>
          <p className="ds-copy">
            Nossa operação une organização técnica, colaboração entre frentes e
            responsabilidade ponta a ponta para que software, hardware e
            infraestrutura trabalhem em sintonia.
          </p>
        </div>

        <div className="team-layout ds-grid">
          <div className="team-visual">
            <RealMediaSlot
              src={media.src}
              avifSrc={media.avifSrc}
              alt={media.alt}
              label="Operação Integrada Resets"
              sublabel="Desenvolvimento · Infraestrutura · Suporte · Atendimento"
              variant="team"
              aspect="4/3"
              fallbackVisual={
                <div className="team-orbital" aria-hidden="true">
                  <span className="team-orbital__ring team-orbital__ring--outer" />
                  <span className="team-orbital__ring team-orbital__ring--inner" />
                  <span className="team-orbital__node team-orbital__node--1" />
                  <span className="team-orbital__node team-orbital__node--2" />
                  <span className="team-orbital__node team-orbital__node--3" />
                  <span className="team-orbital__node team-orbital__node--4" />
                  <span className="team-orbital__core">RESETS</span>
                </div>
              }
            />
          </div>

          <ul className="team-pillars">
            {workCells.map((cell) => (
              <li key={cell.name} className="team-pillar-card">
                <span className="team-pillar-card__code" aria-hidden="true">
                  {cell.code}
                </span>
                <div>
                  <h3>{cell.name}</h3>
                  <p className="ds-copy">{cell.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
