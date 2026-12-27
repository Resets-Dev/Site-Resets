import { useEffect, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';

const profiles = [
  { dpr: 2, fps: 60 },
  { dpr: 1.65, fps: 60 },
  { dpr: 1.25, fps: 45 },
  { dpr: 1, fps: 30 },
] as const;
const compatibility = profiles.length - 1;

function usesSoftwareRendering(
  context: WebGLRenderingContext | WebGL2RenderingContext,
) {
  const extension = context.getExtension('WEBGL_debug_renderer_info');
  const name = extension
    ? context.getParameter(extension.UNMASKED_RENDERER_WEBGL)
    : '';
  return /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(
    String(name),
  );
}

export function SceneLoop({
  onUnavailable,
  onRestored,
  onDpr,
  quality,
  measureLayout,
  panelOpen,
  reducedMotion,
}: {
  onUnavailable: (lost: boolean) => void;
  onRestored: () => void;
  onDpr: (ratio: number) => void;
  quality: RefObject<number>;
  measureLayout: () => void;
  panelOpen: RefObject<boolean>;
  reducedMotion: RefObject<boolean>;
}) {
  const store = useThree((state) => state.get);
  const advance = useThree((state) => state.advance);
  const renderer = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = renderer.domElement;
    const context = renderer.getContext();
    let lost = context.isContextLost();
    let modalOpen = Boolean(document.querySelector('dialog[open]'));
    const coarse = matchMedia('(pointer: coarse)').matches;
    const memory = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    const modest =
      coarse &&
      ((memory !== undefined && memory <= 4) ||
        navigator.hardwareConcurrency <= 4);
    let profile =
      !lost && usesSoftwareRendering(context)
        ? compatibility
        : modest
          ? 2
          : coarse
            ? 1
            : 0;
    let frame = 0;
    let fallbackTimer = 0;
    let previous = 0;
    let lastDraw = 0;
    let nextDraw = 0;
    let elapsed = store().clock.elapsedTime;
    let average = 1000 / 60;
    let renderAverage = 0;
    let spikes = 0;
    let slowFor = 0;
    let fastFor = 0;
    let settleUntil = 0;
    let nativeDpr = 0;
    let uiPending = false;
    let delayedInputUntil = 0;
    let recoveryDelay = 10_000;
    let lastUpgrade = -Infinity;

    function resize() {
      nativeDpr = window.devicePixelRatio || 1;
      const { dpr } = profiles[profile];
      quality.current = profile;
      const { size } = store();
      const limit =
        renderer.capabilities.maxTextureSize /
        Math.max(1, size.width, size.height);
      onDpr(Math.min(nativeDpr, limit, dpr));
    }

    function adapt(now: number, interval: number) {
      if (interval <= 0) return;
      const sample = Math.min(interval, 100);
      average += (sample - average) * 0.12;
      spikes = sample >= 42 ? spikes + 1 : Math.max(0, spikes - 1);
      if (now < settleUntil) return;

      const overloaded = average > 22 || renderAverage > 12;
      slowFor = overloaded ? slowFor + sample : 0;
      fastFor = average < 19 && renderAverage < 7 ? fastFor + sample : 0;

      const inputPressure =
        now < delayedInputUntil && (average > 21 || renderAverage > 8);
      if (
        profile < compatibility &&
        (spikes >= 3 || slowFor >= 650 || inputPressure)
      ) {
        if (now - lastUpgrade < 3500)
          recoveryDelay = Math.min(recoveryDelay * 2, 60_000);
        profile++;
      } else if (profile > 0 && fastFor >= recoveryDelay) {
        profile--;
        lastUpgrade = now;
      } else {
        return;
      }

      slowFor = 0;
      fastFor = 0;
      spikes = 0;
      settleUntil = now + 750;
      nextDraw = 0;
      resize();
    }

    function draw(now: number) {
      frame = 0;
      if (lost || document.hidden || modalOpen) return;
      frame = requestAnimationFrame(draw);

      if (previous) adapt(now, now - previous);
      previous = now;
      if (nativeDpr !== (window.devicePixelRatio || 1)) resize();

      // Leave the next paint to a pending DOM click, tap or keyboard action.
      // Pointer movement and canvas drags do not suspend scene updates.
      if (uiPending) {
        uiPending = false;
        return;
      }

      const fps = Math.min(
        profiles[profile].fps,
        reducedMotion.current ? 20 : panelOpen.current ? 45 : 60,
      );
      const period = 1000 / fps;
      if (nextDraw && now < nextDraw - 1) return;
      nextDraw = nextDraw ? Math.max(now + 1, nextDraw + period) : now + period;

      const interval = lastDraw ? now - lastDraw : 0;
      elapsed += interval ? Math.min(interval / 1000, 0.12) : 1 / 60;
      lastDraw = now;
      const started = performance.now();
      measureLayout();
      advance(elapsed, false);
      const finished = performance.now();
      const duration = finished - started;
      // A slow submission can consume the whole frame budget. Leave a
      // paint opportunity before the next one on persistently overloaded renderers.
      if (profile === compatibility && duration > 18) {
        nextDraw = Math.max(nextDraw, finished + Math.min(32, duration / 2));
      }
      renderAverage += (Math.min(duration, 100) - renderAverage) * 0.18;
    }

    function prioritizeUi(event: Event) {
      const escape = event instanceof KeyboardEvent && event.key === 'Escape';
      const control =
        event.target instanceof Element &&
        event.target.closest(
          'button, a, input, textarea, select, summary, [role="button"], [role="dialog"]',
        );
      if (!escape && !control) return;
      uiPending = true;
      const now = performance.now();
      if (now - event.timeStamp >= 42) delayedInputUntil = now + 400;
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      lastDraw = 0;
      nextDraw = 0;
      average = 1000 / 60;
      renderAverage = 0;
      uiPending = false;
      delayedInputUntil = 0;
      slowFor = 0;
      fastFor = 0;
      spikes = 0;
      settleUntil = performance.now() + 500;
      if (!lost && !document.hidden && !modalOpen) {
        resize();
        frame = requestAnimationFrame(draw);
      }
    }

    function onLost(event?: Event) {
      event?.preventDefault();
      lost = true;
      sync();
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(() => onUnavailable(true), 850);
    }

    function restore() {
      window.clearTimeout(fallbackTimer);
      lost = false;
      if (usesSoftwareRendering(context)) profile = compatibility;
      onUnavailable(false);
      onRestored();
      sync();
    }

    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', restore);
    document.addEventListener('visibilitychange', sync);
    const input = ['pointerdown', 'click', 'keydown'];
    input.forEach((event) =>
      document.addEventListener(event, prioritizeUi, {
        capture: true,
        passive: true,
      }),
    );
    const modalObserver = new MutationObserver(() => {
      const next = Boolean(document.querySelector('dialog[open]'));
      if (next !== modalOpen) {
        modalOpen = next;
        sync();
      }
    });
    modalObserver.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open'],
    });
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (lost) onLost();
    else sync();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
      modalObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      input.forEach((event) =>
        document.removeEventListener(event, prioritizeUi, true),
      );
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', restore);
    };
  }, [
    advance,
    onUnavailable,
    onRestored,
    onDpr,
    renderer,
    quality,
    measureLayout,
    panelOpen,
    reducedMotion,
    store,
  ]);

  return null;
}
