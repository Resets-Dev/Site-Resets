import { motion } from 'framer-motion';
import { useRef, type PointerEvent } from 'react';
import { siteContent, type NeuralNodeId } from '../../data/content';
import type { SoundFx } from '../../hooks/useSoundFx';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { useDeviceMotion } from '../../hooks/useDeviceMotion';

export function NeuralNavigation({
  onSelect,
  onHover,
  sound,
  pointer,
  device,
}: {
  onSelect: (id: NeuralNodeId) => void;
  onHover: (id: NeuralNodeId | null) => void;
  sound: SoundFx;
  pointer: React.RefObject<PointerCoords>;
  device: ReturnType<typeof useDeviceMotion>;
}) {
  const touch = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  function start(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    touch.current = { x: event.clientX, y: event.clientY, moved: false };
    device.dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    if (!touch.current) return;
    const dx = event.clientX - touch.current.x;
    const dy = event.clientY - touch.current.y;
    if (Math.hypot(dx, dy) > 5) touch.current.moved = true;
    pointer.current.nx = Math.max(-1, Math.min(1, dx / 85));
    pointer.current.ny = Math.max(-1, Math.min(1, -dy / 85));
  }
  function end() {
    device.dragging.current = false;
    if (!device.tracking) pointer.current.nx = pointer.current.ny = 0;
    if (touch.current?.moved)
      window.setTimeout(() => {
        touch.current = null;
      }, 0);
  }
  return (
    <motion.nav
      className="neural-navigation"
      aria-label="Explore a Resets"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
     
      <svg
        className="neural-home-links"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[
          'M365 380 Q320 240 205 240',
          'M635 380 Q680 240 795 240',
          'M365 620 Q320 760 205 760',
          'M635 620 Q680 760 795 760',
        ].map((d, i) => (
          <g key={d}>
            <motion.path
              d={d}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: 0.12 + i * 0.07 }}
            />
            <path
              className="neural-signal"
              d={d}
              style={{ animationDelay: `${i * -0.8}s` }}
            />
          </g>
        ))}
      </svg>
      <svg
        className="neural-home-links neural-home-links--mobile"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[
          'M365 390 Q320 320 255 280',
          'M635 390 Q680 320 745 280',
          'M340 595 Q300 660 255 710',
          'M660 595 Q700 660 745 710',
        ].map((d, i) => (
          <g key={d}>
            <path d={d} />
            <path
              className="neural-signal"
              d={d}
              style={{ animationDelay: `${i * -0.7}s` }}
            />
          </g>
        ))}
      </svg>
      {siteContent.neuralNodes.map((node) => {
        return (
          <motion.button
            key={node.id}
            layoutId={node.id}
            type="button"
            data-scene-navigation
            data-corner={node.corner}
            className="neural-node"
            style={{ '--node-accent': node.accentColor } as React.CSSProperties}
            onPointerEnter={() => {
              sound.playHover();
              onHover(node.id);
            }}
            onPointerLeave={() => onHover(null)}
            onFocus={() => onHover(node.id)}
            onBlur={() => onHover(null)}
            onClick={() => {
              sound.playClick();
              onSelect(node.id);
            }}
            transition={{
              layout: { type: 'spring', stiffness: 220, damping: 30 },
            }}
          >
            <span className="neural-node-meta">
              <i className="neural-node-indicator" aria-hidden="true" />
              <span className="neural-node-index">{node.index}</span>
              <span className="neural-node-separator" aria-hidden="true">
                /
              </span>
              <strong>{node.label}</strong>
            </span>
            <span className="neural-node-desc">{node.shortTag}</span>
          </motion.button>
        );
      })}
      <button
        className="neural-logo-touch"
        type="button"
        aria-label={
          device.permission === 'prompt'
            ? 'Ativar movimento da logo'
            : 'Interagir com a logo 3D'
        }
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onClick={() => {
          if (!touch.current?.moved) void device.requestPermission();
          touch.current = null;
        }}
      />
      <p className="neural-touch-hint">
        {device.permission === 'prompt'
          ? 'Toque na logo para ativar o movimento'
          : device.tracking
            ? 'Incline o celular ou arraste'
            : 'Arraste a logo'}
      </p>
    </motion.nav>
  );
}
