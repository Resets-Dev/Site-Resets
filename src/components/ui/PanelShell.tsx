import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { SoundFx } from '../../hooks/useSoundFx';
import type { StudioTheme } from '../../hooks/useTheme';

interface PanelShellProps {
  open: boolean;
  index: string;
  title: string;
  subtitle: string;
  theme: StudioTheme;
  sound: SoundFx;
  onClose: () => void;
  children: ReactNode;
}

export function PanelShell({
  open,
  index,
  title,
  subtitle,
  theme,
  sound,
  onClose,
  children,
}: PanelShellProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, sound]);

  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="pointer-events-none fixed inset-0 z-30 flex justify-end p-3 pt-16 pb-20 sm:p-6 sm:pt-20 sm:pb-6 md:p-8 md:pt-22"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Mobile backdrop click-to-close (desktop keeps left 3D canvas directly draggable!) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="pointer-events-auto fixed inset-0 bg-black/30 backdrop-blur-[2px] md:hidden"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ opacity: 0, x: 48, scale: 0.985 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className={`pointer-events-auto relative flex h-full w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-2xl ${
              isDark
                ? 'border-indigo-300/18 bg-[#070B1E]/84 text-[#F2F5FF] shadow-black/70'
                : 'border-indigo-950/12 bg-white/86 text-[#0B1024] shadow-indigo-950/15'
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-7 sm:py-5 ${
                isDark ? 'border-white/10' : 'border-black/10'
              }`}
            >
              <div>
                <p
                  className={`font-mono text-[10px] tracking-[0.2em] uppercase ${
                    isDark ? 'text-white/50' : 'text-black/50'
                  }`}
                >
                  {index} // RESETS DEV
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold tracking-tight sm:text-2xl">
                  {title}
                </h2>
                <p
                  className={`mt-1 text-xs leading-relaxed sm:text-sm ${
                    isDark ? 'text-white/60' : 'text-black/60'
                  }`}
                >
                  {subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                onMouseEnter={sound.playHover}
                aria-label="Fechar painel"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isDark
                    ? 'border-white/15 bg-white/5 text-white/75 hover:border-white/40 hover:text-white'
                    : 'border-black/15 bg-black/5 text-black/75 hover:border-black/40 hover:text-black'
                }`}
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Body inside fixed drawer */}
            <div className="panel-scroll flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
              {children}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
