import { useState, type FormEvent } from 'react';
import { BrandMark } from '../components/BrandMark';
import { ResetGeometry } from '../components/ResetGeometry';
import { ServiceIcon } from '../components/ServiceIcon';
import { services, serviceKeys } from '../config/services';
import './design-lab.css';

const palette = [
  ['Azul profundo', '000020', 'canvas'],
  ['Azul-marinho', '171A4A', 'panel'],
  ['Preto suave', '131313', 'surface'],
  ['Preto profundo', '090808', 'ink'],
  ['Branco', 'FFFFFF', 'white'],
] as const;

function FormSample() {
  const [status, setStatus] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('Campos validados neste exemplo.');
  }
  return (
    <form className="ds-card lab-fields" onSubmit={submit}>
      <h3>Campos de formulário</h3>
      <label className="ds-field">
        E-mail
        <input type="email" placeholder="nome@exemplo.com" required />
      </label>
      <div className="ds-field">
        <label htmlFor="lab-service">Serviço</label>
        <select id="lab-service" defaultValue="" required>
          <option value="">Selecione um serviço</option>
          {serviceKeys.map((key) => (
            <option key={key} value={key}>
              {services[key].name}
            </option>
          ))}
        </select>
      </div>
      <label className="ds-field">
        Detalhes
        <textarea rows={2} placeholder="Conte o que você precisa." />
      </label>
      <div className="ds-field">
        <label htmlFor="lab-invalid-email">Exemplo de erro</label>
        <input
          id="lab-invalid-email"
          aria-invalid="true"
          aria-describedby="lab-error"
          value="nome@"
          readOnly
        />
        <small id="lab-error">Informe um e-mail completo.</small>
      </div>
      <label className="ds-field">
        Campo indisponível
        <input disabled placeholder="Desativado" />
      </label>
      <div>
        <button className="btn btn-primary" type="submit">
          Validar exemplo
        </button>
      </div>
      <p role="status">{status}</p>
    </form>
  );
}

export default function DesignLab() {
  const [feedback, setFeedback] = useState('');

  return (
    <div className="design-lab">
      <title>Design Lab — Resets 2.0</title>
      <a className="skip-link" href="#lab-conteudo">
        Pular para o conteúdo
      </a>
      <header className="lab-header ds-container">
        <a
          className="lab-lockup"
          href="/"
          aria-label="Resets Design Lab, voltar ao início"
        >
          <BrandMark size={40} /> RESETS <span>Design Lab</span>
        </a>
        <nav aria-label="Seções do laboratório">
          <a href="#identidade">Identidade</a>
          <a href="#tipografia">Tipografia</a>
          <a href="#componentes">Componentes</a>
        </nav>
      </header>
      <main className="ds-container" id="lab-conteudo">
        <section className="lab-hero ds-grid" aria-labelledby="lab-title">
          <div className="lab-hero__copy">
            <p className="ds-kicker">Resets 2.0 / Identidade visual</p>
            <h1 className="ds-display" id="lab-title">
              Tecnologia em <em>movimento.</em>
            </h1>
            <p className="ds-lead">
              Uma identidade que parte da geometria da marca. Curvas, recortes e
              planos escuros desenham o espaço para a próxima Resets.
            </p>
            <a className="btn btn-ghost" href="#identidade">
              Explorar o sistema <span aria-hidden="true">↓</span>
            </a>
          </div>
          <figure className="lab-hero__art">
            <ResetGeometry />
            <figcaption>
              Estudo de forma <span>Arco / corte / eixo</span>
            </figcaption>
          </figure>
        </section>

        <section
          className="lab-section"
          id="identidade"
          aria-labelledby="identity-heading"
        >
          <div className="lab-section__heading">
            <h2 className="ds-heading" id="identity-heading">
              Marca e cor
            </h2>
            <p className="ds-copy">
              Azul profundo sustenta a leitura. O azul-marinho organiza as
              superfícies e os azuis claros concentram as ações e os acentos
              gráficos.
            </p>
          </div>
          <div className="lab-surfaces">
            <figure className="lab-surface lab-surface--ink">
              <BrandMark size={136} />
              <figcaption>Preto profundo</figcaption>
            </figure>
            <figure className="lab-surface lab-surface--navy">
              <BrandMark size={136} />
              <figcaption>Azul-marinho</figcaption>
            </figure>
            <figure className="lab-surface lab-surface--white">
              <BrandMark size={136} />
              <figcaption>Branco</figcaption>
            </figure>
          </div>
          <ul className="lab-palette" aria-label="Paleta oficial">
            {palette.map(([name, hex, color]) => (
              <li key={color}>
                <span className={'lab-swatch lab-swatch--' + color} />
                <strong>{name}</strong>
                <code>{'#' + hex}</code>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="lab-section"
          id="tipografia"
          aria-labelledby="type-heading"
        >
          <div className="lab-section__heading">
            <h2 className="ds-heading" id="type-heading">
              Tipografia
            </h2>
            <p className="ds-copy">
              Bricolage Grotesque dá presença aos títulos. Manrope mantém
              formulários, textos e navegação legíveis.
            </p>
          </div>
          <div className="lab-type ds-grid">
            <div className="lab-type__display">
              <p className="ds-kicker">Bricolage Grotesque / Display</p>
              <p className="ds-display">Forma e função.</p>
            </div>
            <div className="lab-type__text">
              <p className="ds-kicker">Manrope / Texto e interface</p>
              <p className="ds-lead">A solução começa com uma conversa.</p>
              <p className="ds-copy">
                Uma escala fluida ajusta tamanho e espaçamento desde telas
                compactas até composições de largura total.
              </p>
            </div>
          </div>
        </section>

        <section
          className="lab-section"
          id="componentes"
          aria-labelledby="ui-heading"
        >
          <div className="lab-section__heading">
            <h2 className="ds-heading" id="ui-heading">
              Componentes
            </h2>
            <p className="ds-copy">
              Experimente os botões com mouse e teclado. O formulário de exemplo
              valida os campos localmente.
            </p>
          </div>
          <div className="ds-grid lab-samples">
            <div className="lab-samples__left">
              <div className="ds-card">
                <h3>Botões e links</h3>
                <div className="lab-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setFeedback('Ação primária acionada.')}
                  >
                    Primário <span aria-hidden="true">↗</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setFeedback('Ação secundária acionada.')}
                  >
                    Secundário
                  </button>
                  <button
                    type="button"
                    className="btn btn-text"
                    onClick={() => setFeedback('Ação textual acionada.')}
                  >
                    Ação textual
                  </button>
                  <button type="button" className="btn btn-ghost" disabled>
                    Desativado
                  </button>
                </div>
                <hr className="ds-divider" />
                <a href="#tipografia" className="ds-link">
                  Ver escala tipográfica
                </a>
                <p role="status">{feedback}</p>
              </div>
              <div className="ds-card">
                <h3>Cards e ícones</h3>
                <ul className="lab-icon-list">
                  {serviceKeys.map((key) => (
                    <li key={key}>
                      <ServiceIcon service={key} />
                      {services[key].name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <FormSample />
          </div>
        </section>
      </main>
      <footer className="lab-footer ds-container">
        <span>Resets / Design Lab</span>
        <a className="ds-link" href="/">
          Voltar ao site
        </a>
      </footer>
    </div>
  );
}
