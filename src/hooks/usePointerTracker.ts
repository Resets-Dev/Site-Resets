import { useEffect, useRef, useState } from 'react';

export interface PointerCoords {
  nx: number; // -1 to 1
  ny: number; // -1 to 1
  x: number;
  y: number;
}

export function usePointerTracker() {
  const ref = useRef<PointerCoords>({ nx: 0, ny: 0, x: 0, y: 0 });
  const [display, setDisplay] = useState<{ nx: number; ny: number }>({
    nx: 0,
    ny: 0,
  });

  useEffect(() => {
    let frame = 0;

    function onMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = (event.clientX / w) * 2 - 1;
      const ny = -((event.clientY / h) * 2 - 1);
      ref.current = { nx, ny, x: event.clientX, y: event.clientY };

      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          setDisplay({ nx: ref.current.nx, ny: ref.current.ny });
        });
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return { pointerRef: ref, coords: display };
}
