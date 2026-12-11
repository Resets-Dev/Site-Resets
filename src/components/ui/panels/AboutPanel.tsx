import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '../../../data/content';
import type { SoundFx } from '../../../hooks/useSoundFx';
import type { StudioTheme } from '../../../hooks/useTheme';
import { FounderInstagramLink } from '../../FounderInstagramLink';
import './about-founders.css';

interface AboutPanelProps {
  theme: StudioTheme;
  sound: SoundFx;
  onStartProject: () => void;
}

export function AboutPanel({ theme, sound, onStartProject }: AboutPanelProps) {
  const isDark = theme === 'dark';
  const { about } = siteContent;

  const cardSurface = isDark
    ? 'border-white/10 bg-white/[0.03]'
    : 'border-black/10 bg-black/[0.025]';

  return (
    <div className="flex flex-col gap-6">
      {/* Manifesto */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <p
          className={`font-mono text-[10px] tracking-[0.2em] uppercase ${
            isDark ? 'text-white/50' : 'text-black/50'
          }`}
        >
          {about.eyebrow}
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
          {about.headline}
        </h3>
        <div
          className={`mt-3 flex flex-col gap-2.5 text-xs leading-relaxed sm:text-[13px] ${
            isDark ? 'text-white/75' : 'text-black/75'
          }`}
        >
          {about.manifesto.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-2.5">
        {about.metrics.map((metric) => (
          <div
            key={metric.label}
            className={`rounded-xl border p-3.5 ${cardSurface}`}
          >
            <div className="font-mono text-xl font-semibold tracking-tight sm:text-2xl">
              {metric.value}
            </div>
            <p
              className={`mt-1 text-[11px] leading-snug ${
                isDark ? 'text-white/55' : 'text-black/55'
              }`}
            >
              {metric.label}
            </p>
          </div>
        ))}
      </div>

      {/* Differentials */}
      <div>
        <p
          className={`mb-2.5 font-mono text-[10px] tracking-[0.2em] uppercase ${
            isDark ? 'text-white/45' : 'text-black/45'
          }`}
        >
          Abordagem &amp; Diferenciais
        </p>
        <div className="flex flex-col gap-2.5">
          {about.differentials.map((item, idx) => (
            <div
              key={item.title}
              className={`rounded-xl border p-3.5 ${cardSurface}`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] opacity-45">
                  0{idx + 1}
                </span>
                <h4 className="font-display text-sm font-semibold">
                  {item.title}
                </h4>
              </div>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isDark ? 'text-white/65' : 'text-black/65'
                }`}
              >
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <section className="about-founders" aria-labelledby="about-founders-heading">
        <h3
          id="about-founders-heading"
          className={`font-mono text-[11px] font-semibold tracking-[0.2em] uppercase ${
            isDark ? 'text-white/65' : 'text-black/65'
          }`}
        >
          Fundadores
        </h3>
        <div className="about-founders__grid">
          {about.founders.map((founder) => (
            <article
              key={founder.id}
              data-founder={founder.id}
              className={`about-founders__card border ${cardSurface}`}
            >
              <div className="about-founders__portrait">
                <img
                  src={founder.photo}
                  alt={founder.name}
                  width={864}
                  height={1152}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="about-founders__profile">
                <h4 className="about-founders__name">{founder.name}</h4>
                <p className="about-founders__role">
                  <span className={`font-semibold ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                    {founder.role}
                  </span>
                  <span>{founder.specialty}</span>
                </p>
                <p className="about-founders__education">{founder.education}</p>
              </div>
              <div className="about-founders__socials">
                <a
                  href={founder.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GitHub de ${founder.name} (abre em nova aba)`}
                  onClick={sound.playClick}
                  onMouseEnter={sound.playHover}
                  className="about-founders__github"
                >
                  GitHub <ArrowUpRight size={12} aria-hidden="true" />
                </a>
                <FounderInstagramLink name={founder.name} href={founder.instagram} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onStartProject();
        }}
        onMouseEnter={sound.playHover}
        className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-all ${
          isDark
            ? 'border-white/25 bg-[#F2F2F0] text-[#0A0A0A] hover:bg-white'
            : 'border-black/25 bg-[#0A0A0A] text-[#F2F2F0] hover:bg-black/85'
        }`}
      >
        <span>CONVERSAR SOBRE SEU PROJETO</span>
        <ArrowUpRight size={14} />
      </button>
    </div>
  );
}
