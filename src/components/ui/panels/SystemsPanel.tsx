import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Sparkles } from 'lucide-react';
import { siteContent, type SystemItem } from '../../../data/content';
import type { SoundFx } from '../../../hooks/useSoundFx';
import type { StudioTheme } from '../../../hooks/useTheme';

interface SystemsPanelProps {
  theme: StudioTheme;
  sound: SoundFx;
  filterIds?: string[];
  onHoverAccent: (color: string | null) => void;
  onRequestDemo: (system: SystemItem) => void;
}

export function SystemsPanel({
  theme,
  sound,
  filterIds,
  onHoverAccent,
  onRequestDemo,
}: SystemsPanelProps) {
  const isDark = theme === 'dark';
  const items = filterIds
    ? siteContent.systems.filter((s) => filterIds.includes(s.id))
    : siteContent.systems;

  return (
    <div
      className="flex flex-col gap-4"
      onMouseLeave={() => onHoverAccent(null)}
    >
      {items.map((sys, idx) => (
        <motion.article
          key={sys.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: idx * 0.055,
            type: 'spring',
            stiffness: 320,
            damping: 28,
          }}
          onMouseEnter={() => {
            sound.playHover();
            onHoverAccent(sys.accentColor);
          }}
          onFocus={() => onHoverAccent(sys.accentColor)}
          className={`group relative overflow-hidden rounded-xl border p-4 transition-colors sm:p-5 ${
            isDark
              ? 'border-white/10 bg-white/[0.03] hover:border-white/28 hover:bg-white/[0.055]'
              : 'border-black/10 bg-black/[0.025] hover:border-black/28 hover:bg-black/[0.045]'
          }`}
        >
          {/* Minimal Architectural Preview Stage */}
          <div
            className={`relative mb-4 flex h-28 flex-col justify-between overflow-hidden rounded-lg border p-3.5 ${
              isDark
                ? 'border-white/10 bg-[#070709]'
                : 'border-black/10 bg-[#EBEBE7]'
            }`}
          >
            <div
              className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-30 blur-2xl transition-opacity duration-300 group-hover:opacity-65"
              style={{ background: sys.accentColor }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage: `radial-gradient(${isDark ? '#ffffff30' : '#00000025'} 1px, transparent 1px)`,
                backgroundSize: '14px 14px',
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: sys.accentColor }}
                />
                {sys.code}
              </span>
              <span className="opacity-55">{sys.previewLabel}</span>
            </div>
            <div className="relative z-10 flex items-end justify-between">
              <span className="font-mono text-[10px] tracking-[0.14em] opacity-60">
                {sys.previewMeta}
              </span>
              <Sparkles
                size={13}
                className="opacity-40 transition-opacity group-hover:opacity-90"
                style={{ color: sys.accentColor }}
              />
            </div>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className={`font-mono text-[10px] tracking-[0.16em] uppercase ${
                  isDark ? 'text-white/50' : 'text-black/50'
                }`}
              >
                {sys.category}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold tracking-tight">
                {sys.name}
              </h3>
            </div>
            {sys.url && (
              <a
                href={sys.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={sound.playClick}
                onMouseEnter={sound.playHover}
                aria-label={`Abrir ${sys.name}`}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isDark
                    ? 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'
                    : 'border-black/15 text-black/65 hover:border-black/40 hover:text-black'
                }`}
              >
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          <p
            className={`mt-2 text-xs leading-relaxed sm:text-[13px] ${
              isDark ? 'text-white/70' : 'text-black/70'
            }`}
          >
            {sys.problemSolved}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {sys.stack.map((tag) => (
              <span
                key={tag}
                className={`rounded-md border px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] ${
                  isDark
                    ? 'border-white/10 bg-white/[0.04] text-white/75'
                    : 'border-black/10 bg-black/[0.04] text-black/75'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t pt-3.5 border-current/10">
            <span
              className={`font-mono text-[10px] tracking-[0.14em] uppercase ${
                isDark ? 'text-white/45' : 'text-black/45'
              }`}
            >
              LUZ 3D REATIVA
            </span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onRequestDemo(sys);
              }}
              onMouseEnter={sound.playHover}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-all ${
                isDark
                  ? 'border-white/25 bg-white text-[#0A0A0A] hover:bg-white/90'
                  : 'border-black/25 bg-[#0A0A0A] text-[#F2F2F0] hover:bg-black/85'
              }`}
            >
              <span>SOLICITAR DEMO</span>
              <ArrowUpRight size={12} />
            </button>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
