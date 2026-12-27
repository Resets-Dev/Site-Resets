import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { useDeviceMotion } from '../../hooks/useDeviceMotion';
import { notifySceneLayout } from '../canvas/useSceneLayout';
import { LogoTouchControl } from './LogoTouchControl';
import { ArrowLeft } from 'lucide-react';
import { siteContent, type PanelId } from '../../data/content';
import type { SoundFx } from '../../hooks/useSoundFx';
import type { StudioTheme } from '../../hooks/useTheme';

export function PanelShell({
  open,
  panelId,
  index,
  title,
  subtitle,
  sound,
  pointer,
  device,
  onClose,
  onExitComplete,
  children,
}: {
  open: boolean;
  panelId: PanelId;
  index: string;
  title: string;
  subtitle: string;
  theme: StudioTheme;
  sound: SoundFx;
  pointer: React.RefObject<PointerCoords>;
  device: ReturnType<typeof useDeviceMotion>;
  onClose: () => void;
  onExitComplete?: () => void;
  children: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const callback = useRef(onClose);
  callback.current = onClose;
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        sound.playClick();
        callback.current();
      }
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [open, panelId, sound.playClick]);
  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {open && (
        <motion.section
          className="neural-panel-shell"
          data-panel={panelId}
          style={
            {
              '--panel-accent':
                siteContent.neuralNodes.find((node) => node.id === panelId)
                  ?.accentColor ?? '#60A5FA',
            } as React.CSSProperties
          }
          role="dialog"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
        >
          <LogoTouchControl pointer={pointer} device={device} desktop />
          <div className="neural-panel-toolbar">
            <button
              ref={closeRef}
              type="button"
              className="neural-back"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
            >
              <ArrowLeft size={18} /> Voltar ao início
            </button>
          </div>
          <motion.div
            key={`heading-${panelId}`}
            layoutId={
              panelId === 'contato' ? undefined : (panelId ?? undefined)
            }
            className="neural-panel-heading"
            onLayoutAnimationComplete={notifySceneLayout}
            transition={{
              layout: { type: 'spring', stiffness: 220, damping: 31 },
            }}
          >
            <LogoTouchControl pointer={pointer} device={device} panel />
            <div className="neural-panel-title">
              <span className="neural-eyebrow">
                {index && `${index} / `} RESETS DEV // NEURAL
              </span>
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </div>
          </motion.div>
          <motion.div
            key={`content-${panelId}`}
            className="neural-panel-content panel-scroll"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.08 }}
          >
            {children}
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
