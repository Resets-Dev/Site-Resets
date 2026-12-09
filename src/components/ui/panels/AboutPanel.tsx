import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '../../../data/content';
import type { SoundFx } from '../../../hooks/useSoundFx';
import type { StudioTheme } from '../../../hooks/useTheme';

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

      {/* Founders */}
      <div>
        <p
          className={`mb-2.5 font-mono text-[10px] tracking-[0.2em] uppercase ${
            isDark ? 'text-white/45' : 'text-black/45'
          }`}
        >
          Fundadores
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {about.founders.map((founder) => (
            <div
              key={founder.name}
              className={`flex items-center gap-3 rounded-xl border p-3 ${cardSurface}`}
            >
              <img
                src={founder.photo}
                alt={founder.name}
                loading="lazy"
                className="h-14 w-14 shrink-0 rounded-lg object-cover object-top"
              />
              <div className="min-w-0">
                <h4 className="truncate font-display text-sm font-semibold">
                  {founder.name}
                </h4>
                <p
                  className={`truncate text-[11px] ${
                    isDark ? 'text-white/60' : 'text-black/60'
                  }`}
                >
                  {founder.education}
                </p>
                <a
                  href={founder.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={sound.playClick}
                  onMouseEnter={sound.playHover}
                  className="mt-1 inline-flex items-center gap-0.5 font-mono text-[10px] uppercase opacity-75 hover:opacity-100"
                >
                  GitHub <ArrowUpRight size={11} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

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
