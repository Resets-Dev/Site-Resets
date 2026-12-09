import { useEffect, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';

const profiles = [
  { scale: 1, fps: 60, shadowFps: 30 }, // Ultra
  { scale: 0.85, fps: 60, shadowFps: 30 }, // Alta
  { scale: 0.72, fps: 60, shadowFps: 20 }, // Adaptativa
  { scale: 0.65, fps: 30, shadowFps: 15 }, // Compatibilidade
] as const;

export function SceneLoop({ onUnavailable, onRestored, onDpr, shadowCadence }: {
  onUnavailable: (lost: boolean) => void;
  onRestored: () => void;
  onDpr: (ratio: number) => void;
  shadowCadence: RefObject<number>;
}) {
  const store = useThree((state) => state.get);
  const advance = useThree((state) => state.advance);
  const renderer = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = renderer.domElement;
    let profile = 0;
    let frame = 0;
    let fallbackTimer = 0;
    let previous = 0;
    let lastDraw = 0;
    let elapsed = store().clock.elapsedTime;
    let average = 1000 / 60;
    let slowFor = 0;
    let fastFor = 0;
    let settleUntil = performance.now() + 1800;
    let lost = renderer.getContext().isContextLost();
    let nativeDpr = 0;

    function resize() {
      nativeDpr = window.devicePixelRatio || 1;
      const { scale, shadowFps } = profiles[profile];
      shadowCadence.current = 1 / shadowFps;
      const { size } = store();
      const maxBuffer = renderer.capabilities.maxTextureSize;
      const limit = maxBuffer / Math.max(1, size.width, size.height);
      const ratio = Math.min(nativeDpr, limit, Math.max(1, Math.min(2, nativeDpr) * scale));
      onDpr(ratio);
    }

    function draw(now: number) {
      frame = 0;
      if (lost || document.hidden) return;

      const interval = previous ? now - previous : 0;
      previous = now;
      if (now >= settleUntil && interval > 0) {
        average += (Math.min(interval, 100) - average) * 0.075;
        slowFor = average > 22 ? slowFor + interval : 0;
        fastFor = average < (profile === 3 ? 34 : 18) ? fastFor + interval : 0;
        if (profile < profiles.length - 1 && slowFor > 1500) {
          profile++;
          resize();
          resetSampling(now, 3500);
        } else if (profile > 0 && fastFor > 12000) {
          profile--;
          resize();
          resetSampling(now, 5500);
        }
      }

      if (nativeDpr !== (window.devicePixelRatio || 1)) resize();
      // Keep display cadence on fast devices and skip alternating refreshes
      // only when the compatibility profile needs to target 30 FPS.
      if (profile !== 3 || !lastDraw || now - lastDraw >= 1000 / profiles[profile].fps - 1) {
        elapsed += lastDraw ? Math.min((now - lastDraw) / 1000, 0.05) : 1 / 60;
        lastDraw = now;
        advance(elapsed, false);
      }
      frame = requestAnimationFrame(draw);
    }

    function resetSampling(now: number, delay: number) {
      average = 1000 / 60;
      slowFor = 0;
      fastFor = 0;
      settleUntil = now + delay;
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      lastDraw = 0;
      resetSampling(performance.now(), 1800);
      if (!lost && !document.hidden) {
        resize();
        frame = requestAnimationFrame(draw);
      }
    }

    function onLost(event?: Event) {
      event?.preventDefault();
      lost = true;
      sync();
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(() => onUnavailable(true), 4000);
    }

    function restore() {
      window.clearTimeout(fallbackTimer);
      lost = false;
      onUnavailable(false);
      onRestored();
      sync();
    }

    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', restore);
    document.addEventListener('visibilitychange', sync);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (lost) onLost();
    else sync();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', restore);
    };
  }, [advance, onUnavailable, onRestored, onDpr, renderer, shadowCadence, store]);

  return null;
}
