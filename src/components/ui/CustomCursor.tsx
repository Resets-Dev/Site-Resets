import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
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

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const smoothX = useSpring(mouseX, { stiffness: 460, damping: 34, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 460, damping: 34, mass: 0.4 });

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updateEnabled = () => setEnabled(media.matches);
    updateEnabled();
    media.addEventListener('change', updateEnabled);
    return () => media.removeEventListener('change', updateEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    function onMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
      setVisible(true);

      const target = event.target as HTMLElement | null;
      const interactive = target?.closest(
        'a, button, input, textarea, [data-cursor="pointer"]',
      );
      setUiHover(Boolean(interactive));
    }

    function onLeave() {
      setVisible(false);
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, mouseX, mouseY]);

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
      style={{ x: smoothX, y: smoothY }}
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
