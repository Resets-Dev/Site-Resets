import { useEffect, useRef } from 'react';

export interface ArtworkScene {
  setVisible(visible: boolean): void;
  dispose(): void;
}

interface SceneOptions {
  light: boolean;
  compact: boolean;
  onFrame(): void;
  onFallback(): void;
}

export type SceneFactory = (
  host: HTMLDivElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  options: SceneOptions,
) => ArtworkScene;

export function useArtworkScene(loadScene: () => Promise<SceneFactory>) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!frame.current || !layer.current || !window.IntersectionObserver)
      return;
    const host: HTMLDivElement = frame.current;
    const surface: HTMLDivElement = layer.current;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let attempted = false;
    let revision = 0;
    let scene: ArtworkScene | undefined;
    let cancelIdle: (() => void) | undefined;

    async function load(ticket: number) {
      const canvas = document.createElement('canvas');
      const compact = window.matchMedia(
        '(max-width: 720px), (pointer: coarse)',
      ).matches;
      const constrained =
        navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
      const light = compact || constrained;

      let context: WebGL2RenderingContext | null = null;
      let owned = false;
      try {
        context = canvas.getContext('webgl2', {
          alpha: true,
          antialias: !light,
          powerPreference: 'low-power',
        });
        if (!context) return;

        const createScene = await loadScene();
        if (ticket !== revision || reduced.matches) return;
        if (!visible || document.hidden) {
          attempted = false;
          return;
        }

        surface.append(canvas);
        scene = createScene(host, canvas, context, {
          light,
          compact,
          onFrame: () => {
            host.dataset.scene = 'ready';
          },
          onFallback: () => {
            delete host.dataset.scene;
          },
        });
        owned = true;
        scene.setVisible(true);
      } catch {
        canvas.remove();
        delete host.dataset.scene;
      } finally {
        if (!owned) context?.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }

    function sync() {
      const active = visible && !document.hidden && !reduced.matches;
      scene?.setVisible(active);
      if (reduced.matches) {
        revision++;
        cancelIdle?.();
        cancelIdle = undefined;
        scene?.dispose();
        scene = undefined;
        surface.replaceChildren();
        delete host.dataset.scene;
        attempted = false;
        return;
      }
      if (!active || attempted) return;
      attempted = true;

      const ticket = ++revision;
      const start = () => {
        cancelIdle = undefined;
        if (visible && !document.hidden && !reduced.matches) void load(ticket);
        else attempted = false;
      };
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(start, { timeout: 650 });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(start, 0);
        cancelIdle = () => window.clearTimeout(id);
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.1 },
    );
    observer.observe(host);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      revision++;
      cancelIdle?.();
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      scene?.dispose();
      surface.replaceChildren();
      delete host.dataset.scene;
    };
  }, [loadScene]);

  return { frame, layer };
}
