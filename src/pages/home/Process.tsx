const steps = [
  [
    'Conversa',
    'Entendemos sua necessidade, suas prioridades e o cenário atual.',
  ],
  ['Planejamento', 'Definimos a solução, o escopo e os prazos junto com você.'],
  [
    'Desenvolvimento',
    'Executamos o que foi combinado, com comunicação durante o trabalho.',
  ],
  [
    'Entrega',
    'Conferimos o funcionamento e orientamos você para começar a usar.',
  ],
];

export function Process() {
  return (
    <section
      id="processo"
      className="home-section home-process"
      aria-labelledby="process-title"
    >
      <div className="ds-container ds-grid home-process__grid">
        <div className="home-process__intro">
          <p className="ds-kicker home-kicker">Como funciona</p>
          <h2 className="ds-heading" id="process-title">
            Da conversa <em>à solução.</em>
          </h2>
          <p className="ds-copy">
            Você não precisa chegar com todas as respostas. Nós ajudamos a
            organizar o caminho.
          </p>
        </div>
        <ol className="home-process__steps">
          {steps.map(([title, description], index) => (
            <li key={title} className="home-process__item">
              <span className="home-process__node" aria-hidden="true" />
              <div className="home-process__card">
                <span className="home-process__number" aria-hidden="true">
                  0{index + 1}
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
