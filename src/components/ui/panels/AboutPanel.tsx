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

  return (
    <div className="about-editorial">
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

      {/* Differentials */}
      <section className="about-approach">
        <p
          className={`mb-2.5 font-mono text-[10px] tracking-[0.2em] uppercase ${
            isDark ? 'text-white/45' : 'text-black/45'
          }`}
        >
          Abordagem &amp; Diferenciais
        </p>
        <div className="about-approach-list">
          {about.differentials.map((item, idx) => (
            <div key={item.title} className="about-approach-item">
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
      </section>

      <section
        className="about-founders"
        aria-labelledby="about-founders-heading"
      >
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
              className="about-founders__card"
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
                  <span
                    className={`font-semibold ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}
                  >
                    {founder.role}
                  </span>
                  <span>{founder.specialty}</span>
                </p>
                <p className="about-founders__education">{founder.education}</p>
                <p className="about-founders__education">{founder.focus}</p>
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
                <FounderInstagramLink
                  name={founder.name}
                  href={founder.instagram}
                />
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
        className="neural-primary justify-self-start"
      >
        <span>CONVERSAR SOBRE SEU PROJETO</span>
        <ArrowUpRight size={14} />
      </button>
    </div>
  );
}
