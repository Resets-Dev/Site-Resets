const benefits = [
  {
    label: 'Atendimento direto',
    title: 'Primeiro, entender.',
    description:
      'Sua rotina vem antes da ferramenta. Conversamos sobre o que precisa funcionar melhor para indicar uma solução que faça sentido.',
  },
  {
    label: 'Planejamento e transparência',
    title: 'Clareza em cada etapa.',
    description:
      'Escopo, prazo e próximos passos combinados com você. Comunicação simples para acompanhar o trabalho sem ficar no escuro.',
  },
  {
    label: 'Cuidado com os detalhes',
    title: 'Uma solução para usar.',
    description:
      'Visual bem cuidado, funcionamento e orientação na entrega. Tecnologia pensada para entrar na sua rotina.',
  },
];

export function Differentials() {
  return (
    <section
      id="diferenciais"
      className="home-section home-benefits"
      aria-labelledby="benefits-title"
    >
      <div className="ds-container">
        <h2 className="ds-heading" id="benefits-title">
          Por que a Resets.
        </h2>
        <div className="ds-grid home-benefits__grid">
          {benefits.map(({ label, title, description }) => (
            <article key={title}>
              <p className="ds-kicker home-kicker">{label}</p>
              <h3>{title}</h3>
              <p className="ds-copy">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
