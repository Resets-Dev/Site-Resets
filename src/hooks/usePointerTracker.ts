import { useEffect, useRef, type RefObject } from 'react';

export interface PointerCoords {
  nx: number;
  ny: number;
  x: number;
  y: number;
}

function formatCoord(value: number) {
  return (value >= 0 ? '+' : '-') + Math.abs(value).toFixed(2);
}

export function usePointerTracker(readout: RefObject<HTMLDivElement | null>) {
  const pointer = useRef<PointerCoords>({ nx: 0, ny: 0, x: 0, y: 0 });

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    let frame = 0;

    function updateReadout() {
      frame = 0;
      const el = readout.current;
      if (!el) return;
      const { nx, ny } = pointer.current;
      const next = 'POS X ' + formatCoord(nx) + ' · Y ' + formatCoord(ny);
      if (el.textContent !== next) el.textContent = next;
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      const position = pointer.current;
      position.x = event.clientX;
      position.y = event.clientY;
      position.nx = (position.x / (window.innerWidth || 1)) * 2 - 1;
      position.ny = 1 - (position.y / (window.innerHeight || 1)) * 2;

      if (!frame && desktop.matches) frame = requestAnimationFrame(updateReadout);
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    desktop.addEventListener('change', updateReadout);
    return () => {
      window.removeEventListener('pointermove', onMove);
      desktop.removeEventListener('change', updateReadout);
      cancelAnimationFrame(frame);
    };
  }, [readout]);

  return pointer;
}
