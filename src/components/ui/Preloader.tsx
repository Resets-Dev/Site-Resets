import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteContent } from '../../data/content';
import type { StudioTheme } from '../../hooks/useTheme';

interface PreloaderProps {
  sceneReady: boolean;
  theme: StudioTheme;
  onComplete: () => void;
}

export function Preloader({ sceneReady, theme, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let current = 0;
    let completion = 0;
    const interval = window.setInterval(() => {
      const cap = sceneReady ? 100 : 88;
      const step = sceneReady ? Math.max(4, (100 - current) * 0.28) : 5;
      current = Math.min(cap, current + step);
      setProgress(Math.round(current));

      if (current >= 100) {
        window.clearInterval(interval);
        completion = window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 240);
      }
    }, 32);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(completion);
    };
  }, [sceneReady, onComplete]);

  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="studio-preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          className={`fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-10 ${
            isDark
              ? 'bg-[#050716] text-[#F2F5FF]'
              : 'bg-[#EDF0F7] text-[#0B1024]'
          }`}
          aria-live="polite"
          aria-label="Carregando experiência 3D"
        >
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.2em] uppercase opacity-60">
            <span>{siteContent.brand.name}</span>
            <span>WEBGL // STUDIO</span>
          </div>

          <div className="flex flex-col items-center gap-5">
            <span className="font-mono text-6xl font-light tracking-tighter tabular-nums sm:text-8xl">
              {String(progress).padStart(2, '0')}
              <span className="text-2xl opacity-45 sm:text-3xl">%</span>
            </span>
            <div
              className={`h-px w-48 overflow-hidden sm:w-64 ${
                isDark ? 'bg-white/15' : 'bg-black/15'
              }`}
            >
              <motion.div
                className={isDark ? 'h-full bg-white' : 'h-full bg-black'}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: progress / 100 }}
                transition={{ ease: 'easeOut', duration: 0.12 }}
                style={{ transformOrigin: 'left center' }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.18em] uppercase opacity-50">
            <span>{siteContent.brand.location}</span>
            <span>INICIALIZANDO CENA 3D</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
