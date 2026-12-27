import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { buildWhatsAppLink, siteContent } from '../../../data/content';
import type { SoundFx } from '../../../hooks/useSoundFx';
import type { StudioTheme } from '../../../hooks/useTheme';

interface ContactPanelProps {
  theme: StudioTheme;
  sound: SoundFx;
  presetType?: string;
  presetMessage?: string;
}

export function ContactPanel({
  theme,
  sound,
  presetType,
  presetMessage,
}: ContactPanelProps) {
  const [name, setName] = useState('');
  const [projectType, setProjectType] = useState<string>(
    presetType || siteContent.contactForm.projectTypes[0],
  );
  const [message, setMessage] = useState(presetMessage || '');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (presetType) setProjectType(presetType);
  }, [presetType]);

  useEffect(() => {
    if (presetMessage) setMessage(presetMessage);
  }, [presetMessage]);

  const isDark = theme === 'dark';

  const inputStyles = isDark
    ? 'border-white/15 bg-white/[0.04] text-[#F2F2F0] placeholder:text-white/35 focus:border-white/50'
    : 'border-[#D4DCE8] bg-[#FAFBFD] text-[#172033] placeholder:text-[#536176] focus:border-[#171A4A]';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError('Informe seu nome para iniciarmos o atendimento.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Descreva brevemente o que você precisa (mín. 8 caracteres).');
      return;
    }
    setError(null);
    sound.playClick();

    const formatted = [
      `Olá, Resets Dev! Meu nome é *${name.trim()}*.`,
      `Tipo de projeto: *${projectType}*`,
      '',
      `Mensagem: ${message.trim()}`,
    ].join('\n');

    setSent(true);
    window.open(buildWhatsAppLink(formatted), '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error && (
          <div
            role="alert"
            className={`rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs ${isDark ? 'text-red-400' : 'text-red-700'}`}
          >
            {error}
          </div>
        )}

        {sent && (
          <div
            role="status"
            className={`flex items-start gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}
          >
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
            <span>
              WhatsApp aberto com seu briefing preenchido. Se preferir, envie
              também pelo canal direto abaixo.
            </span>
          </div>
        )}

        <div>
          <label
            htmlFor="contact-name"
            className={`mb-1.5 block font-mono text-[10px] tracking-[0.18em] uppercase ${
              isDark ? 'text-white/55' : 'text-[#536176]'
            }`}
          >
            Seu nome *
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Mariana Silva"
            autoComplete="name"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors ${inputStyles}`}
          />
        </div>

        <div>
          <span
            className={`mb-2 block font-mono text-[10px] tracking-[0.18em] uppercase ${
              isDark ? 'text-white/55' : 'text-[#536176]'
            }`}
          >
            Tipo de projeto
          </span>
          <div className="flex flex-wrap gap-2">
            {siteContent.contactForm.projectTypes.map((chip) => {
              const selected = projectType === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setProjectType(chip);
                  }}
                  onMouseEnter={sound.playHover}
                  aria-pressed={selected}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-all ${
                    selected
                      ? isDark
                        ? 'border-white bg-[#F2F2F0] text-[#0A0A0A]'
                        : 'border-[#171A4A] bg-[#171A4A] text-[#FAFBFD]'
                      : isDark
                        ? 'border-white/15 bg-white/[0.03] text-white/70 hover:border-white/35 hover:text-white'
                        : 'border-black/15 bg-black/[0.03] text-black/70 hover:border-black/35 hover:text-black'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className={`mb-1.5 block font-mono text-[10px] tracking-[0.18em] uppercase ${
              isDark ? 'text-white/55' : 'text-[#536176]'
            }`}
          >
            Mensagem / Desafio *
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Conte brevemente sobre o sistema, aplicativo ou automação que você quer desenvolver..."
            className={`w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors ${inputStyles}`}
          />
        </div>

        <button
          type="submit"
          onMouseEnter={sound.playHover}
          className={`mt-1 inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.15em] uppercase transition-all ${
            isDark
              ? 'border-white bg-[#F2F2F0] text-[#0A0A0A] hover:bg-white'
              : 'border-[#171A4A] bg-[#171A4A] text-[#FAFBFD] hover:bg-black/85'
          }`}
        >
          <span>ENVIAR BRIEFING VIA WHATSAPP</span>
          <ArrowUpRight size={14} />
        </button>
      </form>

      <div
        className={`border-t pt-4 ${
          isDark ? 'border-white/10' : 'border-black/10'
        }`}
      >
        <p
          className={`mb-2.5 font-mono text-[10px] tracking-[0.18em] uppercase ${
            isDark ? 'text-white/45' : 'text-black/45'
          }`}
        >
          Ou fale diretamente
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <a
            href={buildWhatsAppLink(siteContent.contact.defaultWhatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={sound.playClick}
            onMouseEnter={sound.playHover}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-[11px] tracking-[0.1em] uppercase transition-colors ${
              isDark
                ? 'border-white/15 bg-white/[0.04] text-white hover:border-white/40'
                : 'border-black/15 bg-black/[0.04] text-black hover:border-black/40'
            }`}
          >
            <MessageCircle size={14} />
            <span>{siteContent.contact.whatsappDisplay}</span>
          </a>

          <a
            href={`mailto:${siteContent.contact.email}`}
            onClick={sound.playClick}
            onMouseEnter={sound.playHover}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-[11px] tracking-[0.06em] transition-colors ${
              isDark
                ? 'border-white/15 bg-white/[0.04] text-white/80 hover:border-white/40 hover:text-white'
                : 'border-black/15 bg-black/[0.04] text-black/80 hover:border-black/40 hover:text-black'
            }`}
          >
            <Mail size={14} />
            <span className="truncate">{siteContent.contact.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
