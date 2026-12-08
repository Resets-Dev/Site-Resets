import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  isServiceKey,
  serviceKeys,
  services,
  type ServiceKey,
} from '../config/services';
import { homePath, privacyPath } from '../config/site';
import { trackEvent } from '../services/analytics';
import { whatsappUrl } from '../services/contact';
import { submitQuoteLead } from '../services/crmStore';
import {
  BUDGET_OPTIONS,
  TIMELINE_OPTIONS,
  formatPhoneBR,
  quoteMessage,
} from '../services/quote';

const steps = ['Serviço', 'Contato', 'Escopo', 'Revisão'];

export function QuotePage() {
  const [params] = useSearchParams();
  const preset = params.get('servico');

  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [selection, setSelection] = useState<ServiceKey>();
  const [service, setService] = useState<ServiceKey>();
  const [answers, setAnswers] = useState<string[]>([]);

  // Contato
  const [contactName, setContactName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Manaus - AM');

  // Necessidade e prazo
  const [description, setDescription] = useState('');
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_OPTIONS[0]);
  const [referenceUrl, setReferenceUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');

  // Revisão & envio
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const form = useRef<HTMLFormElement>(null);
  const focusStep = useRef(false);

  useEffect(() => {
    if (isServiceKey(preset)) {
      setSelection(preset);
      setService(preset);
    }
    setReady(true);
  }, [preset]);

  useEffect(() => {
    if (focusStep.current) {
      form.current
        ?.querySelector<HTMLElement>('[data-step]:not([hidden]) h2')
        ?.focus();
    }
  }, [step]);

  function goToStep(next: number) {
    focusStep.current = true;
    setStatusMessage(null);
    setStep(next);
    trackEvent('quote_step', { step: next + 1, label: steps[next] });
  }

  function validateStep(): string | null {
    if (step === 0) {
      if (!selection) return 'Selecione o serviço desejado para continuar.';
    }
    if (step === 1) {
      if (contactName.trim().length < 2)
        return 'Informe seu nome para identificação no atendimento.';
      if (phone.replace(/\D/g, '').length < 10)
        return 'Informe um número de telefone ou WhatsApp válido com DDD.';
      if (city.trim().length < 2) return 'Informe sua cidade.';
    }
    if (step === 2) {
      if (description.trim().length < 10)
        return 'Descreva brevemente sua necessidade (mínimo 10 caracteres).';
      if (
        referenceUrl.trim() &&
        !/^https?:\/\//i.test(referenceUrl.trim())
      ) {
        return 'O link de referência deve começar com http:// ou https://.';
      }
    }
    return null;
  }

  function handleNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateStep();
    if (validationError) {
      setStatusMessage({ type: 'error', text: validationError });
      return;
    }

    if (step === 0 && selection) {
      if (selection !== service) setAnswers([]);
      setService(selection);
      goToStep(1);
    } else if (step === 1) {
      goToStep(2);
    } else if (step === 2 && service) {
      const generated = quoteMessage({
        service,
        answers,
        contactName,
        company,
        phone,
        city,
        description,
        timeline,
        budgetRange,
        referenceUrl,
        attachmentName,
      });
      setMessage(generated);
      goToStep(3);
    }
  }

  async function handleFinalize(openWhatsApp: boolean) {
    if (!service) return;
    setSubmitting(true);
    setStatusMessage(null);

    try {
      const currentService = services[service];
      const structuredAnswers = currentService.questions.map(
        ([question], index) => ({
          question,
          answer: answers[index] || 'Não informado',
        }),
      );

      let id = savedId;
      let synced = false;
      if (!id) {
        const result = await submitQuoteLead({
          serviceKey: service,
          serviceName: currentService.name,
          answers: structuredAnswers,
          contactName: contactName.trim(),
          company: company.trim(),
          phone: phone.trim(),
          city: city.trim(),
          description: description.trim(),
          timeline,
          budgetRange:
            budgetRange === BUDGET_OPTIONS[0] ? undefined : budgetRange,
          referenceUrl: referenceUrl.trim() || undefined,
          attachmentName: attachmentName.trim() || undefined,
        });
        id = result.lead.id;
        synced = result.syncedToCloud;
        setSavedId(id);
        trackEvent('quote_submit', {
          service,
          synced_cloud: synced,
        });
      }

      setStatusMessage({
        type: 'success',
        text: openWhatsApp
          ? 'Solicitação registrada com sucesso! O WhatsApp foi aberto com seu resumo pronto para envio.'
          : 'Solicitação registrada com sucesso! Nossa equipe recebeu seus dados e você também pode continuar pelo WhatsApp quando preferir.',
      });

      if (openWhatsApp) {
        trackEvent('whatsapp_click', {
          source: 'quote_wizard_submit',
          service,
        });
        window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Não foi possível salvar automaticamente agora, mas você pode enviar sua solicitação diretamente pelo botão do WhatsApp.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="conteudo" className="quote-page wrap" tabIndex={-1}>
      <Link className="quote-back" to={homePath}>
        ← Voltar ao início
      </Link>
      <div className="quote-heading">
        <span className="quote-eyebrow">ORÇAMENTO CONSULTIVO</span>
        <h1>
          Estruture seu pedido em <span>4 etapas simples.</span>
        </h1>
        <p>
          Preencha os detalhes da sua necessidade. Organizamos o briefing
          completo para nossa equipe e preparamos o envio direto para o
          WhatsApp da Resets.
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
          onSubmit={handleNext}
          noValidate
        >
          {statusMessage && (
            <div
              role={statusMessage.type === 'error' ? 'alert' : 'status'}
              className={`quote-alert quote-alert--${statusMessage.type}`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* ETAPA 1 — SERVIÇO */}
          <section data-step="0" hidden={step !== 0}>
            <h2 tabIndex={-1}>1. Qual serviço sua empresa precisa?</h2>
            <p className="quote-muted">
              Escolha a frente principal do seu projeto ou atendimento.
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
                    onChange={() => {
                      setSelection(key);
                      setStatusMessage(null);
                    }}
                  />
                  <span>
                    <b>{services[key].name}</b>
                    <small>{services[key].summary}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          </section>

          {/* ETAPA 2 — DADOS DE CONTATO */}
          <section data-step="1" hidden={step !== 1}>
            <h2 tabIndex={-1}>2. Quem vai conversar com a Resets?</h2>
            <p className="quote-muted">
              Serviço selecionado:{' '}
              <strong>{service && services[service].name}</strong>
            </p>
            <div className="quote-fields">
              <label className="quote-field">
                Nome completo *
                <input
                  type="text"
                  name="contactName"
                  required
                  disabled={step !== 1}
                  value={contactName}
                  onChange={(e) => setContactName(e.currentTarget.value)}
                  placeholder="Ex.: Maria Oliveira"
                  autoComplete="name"
                />
              </label>

              <label className="quote-field">
                Empresa <small>(opcional)</small>
                <input
                  type="text"
                  name="company"
                  disabled={step !== 1}
                  value={company}
                  onChange={(e) => setCompany(e.currentTarget.value)}
                  placeholder="Ex.: Nome da sua empresa ou escritório"
                  autoComplete="organization"
                />
              </label>

              <label className="quote-field">
                Telefone ou WhatsApp *
                <input
                  type="tel"
                  name="phone"
                  required
                  disabled={step !== 1}
                  value={phone}
                  onChange={(e) =>
                    setPhone(formatPhoneBR(e.currentTarget.value))
                  }
                  placeholder="(92) 99999-9999"
                  autoComplete="tel"
                />
              </label>

              <label className="quote-field">
                Cidade *
                <input
                  type="text"
                  name="city"
                  required
                  disabled={step !== 1}
                  value={city}
                  onChange={(e) => setCity(e.currentTarget.value)}
                  placeholder="Ex.: Manaus - AM"
                  autoComplete="address-level2"
                />
              </label>
            </div>
          </section>

          {/* ETAPA 3 — ESCOPO, PRAZO, INVESTIMENTO E REFERÊNCIAS */}
          <section data-step="2" hidden={step !== 2}>
            <h2 tabIndex={-1}>3. Detalhes da necessidade</h2>
            <p id="quote-selected" className="quote-muted">
              Quanto mais contexto você compartilhar, mais precisa será nossa
              orientação inicial.
            </p>

            {service && (
              <div id="quote-questions" className="quote-fields">
                {services[service].questions.map(
                  ([question, options], index) => (
                    <label key={question} className="quote-field">
                      {question}
                      <select
                        name={'question-' + index}
                        value={answers[index] ?? ''}
                        disabled={step !== 2}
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
            )}

            <label className="quote-field" htmlFor="quote-details">
              Descrição da necessidade *
              <textarea
                id="quote-details"
                rows={4}
                maxLength={1500}
                required
                disabled={step !== 2}
                value={description}
                onChange={(event) => setDescription(event.currentTarget.value)}
                placeholder="Explique o desafio atual, o objetivo do projeto ou a estrutura que precisa implantar."
              />
            </label>

            <div className="quote-fields">
              <label className="quote-field">
                Prazo desejado
                <select
                  name="timeline"
                  disabled={step !== 2}
                  value={timeline}
                  onChange={(e) => setTimeline(e.currentTarget.value)}
                >
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="quote-field">
                Faixa de investimento <small>(opcional)</small>
                <select
                  name="budgetRange"
                  disabled={step !== 2}
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.currentTarget.value)}
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="quote-field">
                Link de referência <small>(opcional)</small>
                <input
                  type="url"
                  name="referenceUrl"
                  disabled={step !== 2}
                  value={referenceUrl}
                  onChange={(e) => setReferenceUrl(e.currentTarget.value)}
                  placeholder="https://exemplo.com.br"
                />
              </label>

              <label className="quote-field">
                Anexo ou arquivo de referência <small>(opcional)</small>
                <input
                  type="file"
                  name="attachment"
                  disabled={step !== 2}
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xlsx,.zip"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    setAttachmentName(
                      file
                        ? `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`
                        : '',
                    );
                  }}
                />
                {attachmentName && (
                  <small>
                    Selecionado: {attachmentName} — inclua este arquivo ao abrir
                    a conversa no WhatsApp.
                  </small>
                )}
              </label>
            </div>
          </section>

          {/* ETAPA 4 — REVISÃO */}
          <section data-step="3" hidden={step !== 3}>
            <h2 tabIndex={-1}>4. Revise seu pedido antes de enviar</h2>
            <p className="quote-muted">
              Confira todos os dados abaixo. Você pode registrar o pedido e
              continuar o atendimento diretamente pelo WhatsApp.
            </p>

            <dl className="quote-review-grid">
              <div>
                <dt>Serviço</dt>
                <dd>{service ? services[service].name : '—'}</dd>
              </div>
              <div>
                <dt>Solicitante</dt>
                <dd>
                  {contactName}
                  {company ? ` · ${company}` : ''}
                </dd>
              </div>
              <div>
                <dt>Contato &amp; Cidade</dt>
                <dd>
                  {phone} · {city}
                </dd>
              </div>
              <div>
                <dt>Prazo &amp; Investimento</dt>
                <dd>
                  {timeline}
                  {budgetRange !== BUDGET_OPTIONS[0] ? ` · ${budgetRange}` : ''}
                </dd>
              </div>
            </dl>

            <p className="quote-preview-label">Mensagem pronta para WhatsApp:</p>
            <pre id="quote-message" className="quote-message">
              {message}
            </pre>

            <p className="quote-consent-note">
              Ao enviar, você concorda com o uso dos seus dados exclusivamente
              para este atendimento, conforme nossa{' '}
              <Link to={privacyPath}>Política de Privacidade</Link>.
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
              className="btn btn-primary btn-glow"
              hidden={step === 3}
            >
              {step === 2 ? 'Revisar pedido →' : 'Continuar →'}
            </button>

            {step === 3 && (
              <>
                <button
                  type="button"
                  className="btn btn-glass"
                  disabled={submitting}
                  onClick={() => handleFinalize(false)}
                >
                  {savedId ? 'Pedido registrado ✓' : 'Registrar solicitação'}
                </button>
                <button
                  type="button"
                  id="quote-send"
                  className="btn btn-primary btn-glow"
                  disabled={submitting}
                  onClick={() => handleFinalize(true)}
                >
                  Enviar no WhatsApp ↗
                </button>
              </>
            )}
          </div>
        </form>
      </div>

      <p className="quote-direct">
        Prefere conversar direto agora?{' '}
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent('whatsapp_click', { source: 'quote_direct_link' })
          }
        >
          Chame a Resets no WhatsApp ↗
        </a>
      </p>
    </main>
  );
}
