import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { homePath } from '../config/site';
import {
  isServiceKey,
  serviceKeys,
  services,
  type ServiceKey,
} from '../config/services';
import { whatsappUrl } from '../services/contact';
import { quoteMessage } from '../services/quote';

const steps = ['Serviço', 'Detalhes', 'Revisão'];

export function QuotePage() {
  const [params] = useSearchParams();
  const preset = params.get('servico');
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [selection, setSelection] = useState<ServiceKey>();
  const [service, setService] = useState<ServiceKey>();
  const [answers, setAnswers] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [message, setMessage] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const focusStep = useRef(false);
  useEffect(() => {
    setSelection(isServiceKey(preset) ? preset : undefined);
    setReady(true);
  }, [preset]);
  useEffect(() => {
    if (focusStep.current)
      form.current
        ?.querySelector<HTMLElement>('[data-step]:not([hidden]) h2')
        ?.focus();
  }, [step]);

  function goToStep(next: number) {
    focusStep.current = true;
    setStep(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0 && selection) {
      if (selection !== service) setAnswers([]);
      setService(selection);
      goToStep(1);
    } else if (step === 1 && service) {
      setMessage(quoteMessage(service, answers, details));
      goToStep(2);
    }
  }

  return (
    <main className="quote-page wrap">
      <Link className="quote-back" to={homePath}>
        ← Voltar ao início
      </Link>
      <div className="quote-heading">
        <span className="quote-eyebrow">VAMOS RESOLVER</span>
        <h1>
          Seu pedido começa <span>aqui.</span>
        </h1>
        <p>
          Conta o que você precisa. A gente organiza a mensagem e continua a
          conversa no WhatsApp.
        </p>
      </div>
      <noscript>
        <p>
          Para montar seu pedido, ative o JavaScript ou{' '}
          <a href={whatsappUrl()}>fale diretamente pelo WhatsApp</a>.
        </p>
      </noscript>
      <div id="quote-app" hidden={!ready}>
        <ol className="quote-steps" aria-label="Etapas do pedido">
          {steps.map((label, index) => (
            <li
              key={label}
              aria-current={step === index ? 'step' : undefined}
              className={index < step ? 'is-complete' : undefined}
            >
              <span>0{index + 1}</span> {label}
            </li>
          ))}
        </ol>
        <form
          ref={form}
          id="quote-form"
          className="quote-panel"
          onSubmit={submit}
        >
          <section data-step="0" hidden={step !== 0}>
            <h2 tabIndex={-1}>Como podemos ajudar?</h2>
            <p className="quote-muted">
              Escolha o serviço que mais combina com o que você precisa.
            </p>
            <fieldset className="quote-services" disabled={step !== 0}>
              <legend className="quote-sr">Serviço desejado</legend>
              {serviceKeys.map((key) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="service"
                    value={key}
                    checked={selection === key}
                    required
                    onChange={() => setSelection(key)}
                  />
                  <span>
                    <b>{services[key].name}</b>
                    <small>{services[key].summary}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          </section>
          <section data-step="1" hidden={step !== 1}>
            <h2 tabIndex={-1}>Conta um pouco mais.</h2>
            <p id="quote-selected" className="quote-muted">
              {service && services[service].name}
            </p>
            <div id="quote-questions" className="quote-fields">
              {service &&
                services[service].questions.map(
                  ([question, options], index) => (
                    <label key={question} className="quote-field">
                      {question}
                      <select
                        name={'question-' + index}
                        value={answers[index] ?? ''}
                        required
                        disabled={step !== 1}
                        onChange={(event) => {
                          const values = [...answers];
                          values[index] = event.currentTarget.value;
                          setAnswers(values);
                        }}
                      >
                        <option value="">Selecione uma opção</option>
                        {options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                  ),
                )}
            </div>
            <label className="quote-field" htmlFor="quote-details">
              Quer acrescentar algo? <small>(opcional)</small>
              <textarea
                id="quote-details"
                rows={4}
                maxLength={1200}
                disabled={step !== 1}
                value={details}
                onChange={(event) => setDetails(event.currentTarget.value)}
                placeholder="Ex.: quando começou o problema ou o que você gostaria de fazer."
              />
            </label>
          </section>
          <section data-step="2" hidden={step !== 2}>
            <h2 tabIndex={-1}>Tudo certo com seu pedido?</h2>
            <p className="quote-muted">
              Confira a mensagem que vai abrir no WhatsApp.
            </p>
            <pre id="quote-message" className="quote-message">
              {message}
            </pre>
            <p className="quote-muted">
              Você ainda poderá editar e enviar a mensagem no WhatsApp. O
              orçamento será combinado durante o atendimento.
            </p>
          </section>
          <div className="quote-actions">
            <button
              type="button"
              id="quote-prev"
              className="btn btn-ghost"
              hidden={step === 0}
              onClick={() => goToStep(step - 1)}
            >
              ← Voltar
            </button>
            <button
              type="submit"
              id="quote-next"
              className="btn btn-primary"
              hidden={step === 2}
            >
              {step === 1 ? 'Revisar pedido →' : 'Continuar →'}
            </button>
            <a
              id="quote-send"
              className="btn btn-primary"
              href={whatsappUrl(message)}
              target="_blank"
              rel="noopener"
              hidden={step !== 2}
            >
              Continuar no WhatsApp ↗
            </a>
          </div>
        </form>
      </div>
      <p className="quote-direct">
        Prefere conversar direto?{' '}
        <a href={whatsappUrl()} target="_blank" rel="noopener">
          Chame a gente no WhatsApp ↗
        </a>
      </p>
    </main>
  );
}
