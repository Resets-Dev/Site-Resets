import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import type { PointerCoords } from './usePointerTracker';

type OrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<string>;
};

const clamp = (value: number) => Math.max(-1, Math.min(1, value));
const angleDelta = (value: number, base: number) =>
  ((value - base + 540) % 360) - 180;

export function useDeviceMotion(
  pointer: RefObject<PointerCoords>,
  enabled: boolean,
) {
  const [permission, setPermission] = useState<
    'auto' | 'prompt' | 'granted' | 'denied'
  >(() => {
    const sensor = window.DeviceOrientationEvent as
      OrientationConstructor | undefined;
    return sensor?.requestPermission ? 'prompt' : sensor ? 'auto' : 'denied';
  });
  const [tracking, setTracking] = useState(false);
  const dragging = useRef(false);
  const requesting = useRef(false);
  const requestPermission = useCallback(async () => {
    if (
      permission !== 'prompt' ||
      requesting.current ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const sensor = window.DeviceOrientationEvent as OrientationConstructor;
    requesting.current = true;
    try {
      setPermission(
        (await sensor.requestPermission?.()) === 'granted'
          ? 'granted'
          : 'denied',
      );
    } catch {
      setPermission('denied');
    } finally {
      requesting.current = false;
    }
  }, [permission]);

  useEffect(() => {
    const touch = matchMedia('(pointer: coarse)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let base: { beta: number; gamma: number } | null = null;
    let filteredX = 0;
    let filteredY = 0;
    let listening = false;
    let lastSample = 0;

    function reset() {
      base = null;
      filteredX = filteredY = 0;
      lastSample = 0;
      if (touch.matches) pointer.current.nx = pointer.current.ny = 0;
      document.documentElement.style.removeProperty('--device-x');
      document.documentElement.style.removeProperty('--device-y');
    }

    function orient(event: DeviceOrientationEvent) {
      if (event.beta == null || event.gamma == null || dragging.current) return;
      const now = performance.now();
      if (now - lastSample < 25) return;
      const damping = 1 - Math.exp(-Math.min(100, now - lastSample) / 110);
      lastSample = now;
      if (!base) {
        base = { beta: event.beta, gamma: event.gamma };
        setTracking(true);
      }
      const angle =
        ((screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI) /
        180;
      const x = angleDelta(event.gamma, base.gamma) / 21;
      const y = angleDelta(event.beta, base.beta) / 24;
      const targetX = clamp(x * Math.cos(angle) + y * Math.sin(angle));
      const targetY = clamp(y * Math.cos(angle) - x * Math.sin(angle));
      filteredX += (targetX - filteredX) * damping;
      filteredY += (targetY - filteredY) * damping;
      pointer.current.nx = filteredX;
      pointer.current.ny = filteredY;
    }

    function sync() {
      if (listening) window.removeEventListener('deviceorientation', orient);
      reset();
      listening =
        enabled &&
        touch.matches &&
        !reduced.matches &&
        !document.hidden &&
        (permission === 'auto' || permission === 'granted');
      if (listening)
        window.addEventListener('deviceorientation', orient, { passive: true });
      else setTracking(false);
    }

    sync();
    document.addEventListener('visibilitychange', sync);
    touch.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    screen.orientation?.addEventListener('change', reset);
    window.addEventListener('orientationchange', reset);
    return () => {
      window.removeEventListener('deviceorientation', orient);
      document.removeEventListener('visibilitychange', sync);
      touch.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
      screen.orientation?.removeEventListener('change', reset);
      window.removeEventListener('orientationchange', reset);
      reset();
    };
  }, [enabled, permission, pointer]);

  return { permission, tracking, requestPermission, dragging };
}
