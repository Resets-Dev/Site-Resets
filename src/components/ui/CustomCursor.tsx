import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { StudioTheme } from '../../hooks/useTheme';

type CursorVariant = 'default' | 'pointer' | 'drag' | 'grabbing';

interface CustomCursorProps {
  theme: StudioTheme;
  logoHovered: boolean;
  isDragging: boolean;
}

export function CustomCursor({
  theme,
  logoHovered,
  isDragging,
}: CustomCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [uiHover, setUiHover] = useState(false);

  const position = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
    const updateEnabled = () => setEnabled(media.matches);
    updateEnabled();
    media.addEventListener('change', updateEnabled);
    return () => media.removeEventListener('change', updateEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let inside = false;
    let interactive = false;

    function onMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !position.current) return;
      position.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      if (!inside) {
        inside = true;
        setVisible(true);
      }
    }

    function onOver(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
      const next = Boolean(event.target.closest(
        'a, button, input, textarea, [data-cursor="pointer"]',
      ));
      if (interactive !== next) {
        interactive = next;
        setUiHover(next);
      }
    }

    function onLeave() {
      inside = false;
      setVisible(false);
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const variant: CursorVariant = isDragging
    ? 'grabbing'
    : uiHover
      ? 'pointer'
      : logoHovered
        ? 'drag'
        : 'default';

  const isDark = theme === 'dark';
  const size =
    variant === 'drag' || variant === 'grabbing'
      ? 62
      : variant === 'pointer'
        ? 40
        : 22;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[100] hidden md:block"
      ref={position}
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.16 }}
    >
      <motion.div
        className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-[2px] ${
          isDark
            ? 'border-white/50 bg-white/5 text-white'
            : 'border-black/50 bg-black/5 text-black'
        }`}
        animate={{
          width: size,
          height: size,
          scale: variant === 'grabbing' ? 0.88 : 1,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      >
        {(variant === 'drag' || variant === 'grabbing') && (
          <span className="font-mono text-[9px] font-medium tracking-[0.18em] uppercase">
            {variant === 'grabbing' ? '360°' : 'DRAG'}
          </span>
        )}
        {variant === 'default' && (
          <span
            className={`h-1 w-1 rounded-full ${isDark ? 'bg-white' : 'bg-black'}`}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
