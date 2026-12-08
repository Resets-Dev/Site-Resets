import { Link } from 'react-router-dom';
import { contact, homePath, site } from '../config/site';
import { emailUrl } from '../services/contact';

export function PrivacyPage() {
  return (
    <main id="conteudo" className="legal-page wrap" tabIndex={-1}>
      <Link className="quote-back" to={homePath}>
        ← Voltar ao início
      </Link>
      <header className="legal-header">
        <span className="quote-eyebrow">TRANSPARÊNCIA &amp; LGPD</span>
        <h1>Política de Privacidade</h1>
        <p className="ds-copy">
          Esta política explica como a {site.brandName} ({site.legalName})
          coleta, utiliza e protege informações compartilhadas pelos visitantes
          em nosso site oficial.
        </p>
      </header>

      <div className="legal-body">
        <section>
          <h2>1. Dados coletados</h2>
          <p>
            Coletamos exclusivamente os dados informados voluntariamente por
            você no formulário de orçamento ou nos canais diretos de contato:
            nome, empresa (opcional), telefone/WhatsApp, cidade, descrição do
            projeto, prazo e referências enviadas.
          </p>
        </section>

        <section>
          <h2>2. Finalidade do uso</h2>
          <p>
            As informações são utilizadas apenas para responder à sua
            solicitação, elaborar propostas técnicas e comerciais e acompanhar o
            atendimento solicitado. Não vendemos nem compartilhamos seus dados
            com terceiros para fins publicitários.
          </p>
        </section>

        <section>
          <h2>3. Armazenamento e segurança</h2>
          <p>
            Adotamos práticas técnicas de controle de acesso e proteção para
            resguardar os registros comerciais e mensagens trocadas com a nossa
            equipe.
          </p>
        </section>

        <section>
          <h2>4. Métricas de navegação</h2>
          <p>
            Quando configuradas ferramentas de análise (como Google Analytics
            4), os dados são tratados de forma agregada e anonimizada para
            melhorar a experiência de navegação e a qualidade dos serviços.
          </p>
        </section>

        <section>
          <h2>5. Seus direitos (LGPD)</h2>
          <p>
            Você pode solicitar confirmação, correção ou exclusão dos seus dados
            de contato a qualquer momento enviando um e-mail para{' '}
            <a className="ds-link" href={emailUrl}>
              {contact.email}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
