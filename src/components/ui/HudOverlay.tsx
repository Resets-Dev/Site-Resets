import type { RefObject } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Moon,
  Move3D,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { siteContent, type PanelId } from '../../data/content';
import type { SoundFx } from '../../hooks/useSoundFx';
import type { StudioTheme } from '../../hooks/useTheme';

interface HudOverlayProps {
  theme: StudioTheme;
  onToggleTheme: () => void;
  activePanel: PanelId;
  onSelectPanel: (panel: PanelId) => void;
  readout: RefObject<HTMLDivElement | null>;
  sound: SoundFx;
}

export function HudOverlay({
  theme,
  onToggleTheme,
  activePanel,
  onSelectPanel,
  readout,
  sound,
}: HudOverlayProps) {
  const isDark = theme === 'dark';

  const surfaceBtn = isDark
    ? 'border-white/15 bg-[#0A1028]/55 text-[#F2F5FF] hover:border-indigo-300/45 hover:bg-indigo-500/20'
    : 'border-indigo-950/15 bg-white/65 text-[#0B1024] hover:border-indigo-700/40 hover:bg-white/90';

  const ctaBtn = isDark
    ? 'border-indigo-300/40 bg-[#F2F5FF] text-[#050716] hover:bg-white'
    : 'border-indigo-950 bg-[#0B1024] text-[#F2F5FF] hover:bg-indigo-950';

  const mutedText = isDark ? 'text-indigo-100/55' : 'text-slate-900/55';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-7 md:p-9">
      {/* TOP BAR */}
      <header className="flex items-start justify-between gap-3">
        {/* TOP-LEFT: Brand + Status + Coords */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto flex flex-col gap-1.5"
        >
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSelectPanel(null);
            }}
            onMouseEnter={sound.playHover}
            className="group flex items-center gap-2.5 text-left"
            aria-label="Resets Dev — voltar à cena central"
          >
            <span className="font-display text-base font-bold tracking-[0.14em] sm:text-lg">
              {siteContent.brand.name}
            </span>
            <span
              ref={readout}
            className={`hidden font-mono text-[10px] tracking-[0.18em] sm:inline ${mutedText}`}
            >
              // NEURAL
            </span>
          </button>

          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className={mutedText}>{siteContent.brand.statusText}</span>
          </div>

          <div
            ref={readout}
            className={`hidden font-mono text-[10px] tracking-[0.16em] tabular-nums md:block ${mutedText}`}
            aria-hidden="true"
          >
            POS X +0.00 · Y +0.00
          </div>
        </motion.div>

        {/* TOP-RIGHT: Sound Mute + Light/Dark Toggle + Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => sound.toggleMute()}
            onMouseEnter={sound.playHover}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors sm:h-10 sm:w-10 ${surfaceBtn}`}
            aria-label={sound.muted ? 'Ativar efeitos sonoros' : 'Silenciar som'}
            title={sound.muted ? 'Som desativado' : 'Som ativado'}
          >
            {sound.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playThemeToggle();
              onToggleTheme();
            }}
            onMouseEnter={sound.playHover}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors sm:h-10 sm:w-10 ${surfaceBtn}`}
            aria-label={
              isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
            }
            title={isDark ? 'Modo Claro' : 'Modo Escuro'}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSelectPanel(activePanel === 'contato' ? null : 'contato');
            }}
            onMouseEnter={sound.playHover}
            className={`group flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-all sm:h-10 sm:px-5 sm:text-[11px] ${ctaBtn}`}
          >
            <span>{siteContent.brand.ctaLabel}</span>
            <ArrowUpRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>
        </motion.div>
      </header>

      {/* BOTTOM BAR — apenas rodapé direito intacto (menu agora é a rede neural ao redor da seta) */}
      <footer className="flex items-end justify-end">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto flex w-full items-center justify-between gap-2 min-[400px]:gap-4 sm:w-auto sm:flex-col sm:items-end sm:gap-2"
        >
          <div
            className={`flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase ${mutedText}`}
          >
            <Move3D size={13} className="opacity-75" />
            <span>{siteContent.brand.dragHint}</span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.15em] uppercase min-[400px]:gap-3 sm:gap-4 sm:text-[11px]">
            {siteContent.socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                onMouseEnter={sound.playHover}
                onClick={sound.playClick}
                className={`group inline-flex items-center gap-0.5 transition-opacity hover:opacity-100 ${
                  isDark ? 'text-indigo-100/70' : 'text-slate-900/70'
                }`}
              >
                <span className="sm:hidden">{social.shortLabel}</span>
                <span className="hidden sm:inline">{social.label}</span>
                <ArrowUpRight
                  size={11}
                  className="hidden opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 min-[400px]:block"
                />
              </a>
            ))}
          </div>
        </motion.div>
      </footer>
    </div>
  );
}
