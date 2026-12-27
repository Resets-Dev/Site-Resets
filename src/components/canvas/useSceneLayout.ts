import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { NeuralNodeId } from '../../data/content';

const layoutEvent = 'resets:scene-layout';
export const mobileSceneQuery =
  '(max-width: 767px), (pointer: coarse) and (max-width: 1050px)';

export function notifySceneLayout() {
  window.dispatchEvent(new Event(layoutEvent));
}

export interface SceneLayout {
  cards: Partial<Record<NeuralNodeId, DOMRect>>;
  logo: DOMRect | null;
  core: DOMRect | null;
  returnOrigin: DOMRect | null;
}

export function useSceneLayout(
  panelOpen: boolean,
  activeNodeId: NeuralNodeId | null,
) {
  const layout = useRef<SceneLayout>({
    cards: {},
    logo: null,
    core: null,
    returnOrigin: null,
  });
  const dirty = useRef(true);
  const settling = useRef(0);
  const lastMeasure = useRef(0);
  const current = useRef({ panelOpen, activeNodeId });
  const measuredMode = useRef<typeof current.current | null>(null);
  const measuredScrollY = useRef(0);
  const returningHome = useRef(false);
  const appRef = useRef<Element | null>(null);
  const mobile = useMemo(() => window.matchMedia(mobileSceneQuery), []);
  current.current = { panelOpen, activeNodeId };

  const invalidate = useCallback(() => {
    dirty.current = true;
    settling.current = performance.now() + 850;
  }, []);

  useEffect(invalidate, [invalidate, panelOpen, activeNodeId]);
  useEffect(() => {
    const root = document.querySelector('.neural-app');
    appRef.current = root;
    const observer = new ResizeObserver(invalidate);
    if (root) observer.observe(root);
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener(layoutEvent, invalidate);
    window.addEventListener('scroll', invalidate, {
      passive: true,
      capture: true,
    });
    window.visualViewport?.addEventListener('resize', invalidate);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', invalidate);
      window.removeEventListener(layoutEvent, invalidate);
      window.removeEventListener('scroll', invalidate, true);
      window.visualViewport?.removeEventListener('resize', invalidate);
    };
  }, [invalidate]);

  const measure = useCallback(() => {
    const now = performance.now();
    const { panelOpen: open, activeNodeId: active } = current.current;
    const modeChanged =
      measuredMode.current?.panelOpen !== open ||
      measuredMode.current?.activeNodeId !== active;
    const mobileModeChanged = modeChanged && mobile.matches;
    const startsReturn =
      mobileModeChanged && !open && measuredMode.current?.panelOpen === true;
    if (mobileModeChanged) returningHome.current = startsReturn;
    if (
      returningHome.current &&
      (!mobile.matches ||
        open ||
        !appRef.current?.querySelector('.neural-panel-shell'))
    )
      returningHome.current = false;
    // Sample the moving shared-layout card on each rendered frame of the
    // return. Idle measurements retain their existing cadence.
    if (
      !(mobileModeChanged || returningHome.current) &&
      ((!dirty.current && now > settling.current) ||
        now - lastMeasure.current < 30)
    )
      return;
    // The deferred canvas can briefly lag behind the responsive DOM. Keep
    // the last matching snapshot until the new scene and grid agree.
    if (
      mobile.matches &&
      appRef.current &&
      appRef.current.hasAttribute('data-panel-open') !== open
    )
      return;
    dirty.current = false;
    lastMeasure.current = now;
    const rect = (selector: string) => {
      for (const element of document.querySelectorAll(selector)) {
        const bounds = element.getBoundingClientRect();
        if (bounds.width && bounds.height) return bounds;
      }
      return null;
    };
    const cards: SceneLayout['cards'] = {};
    if (!open) {
      document
        .querySelectorAll<HTMLElement>('[data-neural-node]')
        .forEach((element) => {
          const id = element.dataset.neuralNode as NeuralNodeId;
          const bounds = element.getBoundingClientRect();
          if (bounds.width && bounds.height) cards[id] = bounds;
        });
    }
    const isMobile = mobile.matches;
    const scrollY = isMobile ? window.scrollY : 0;
    const previousAnchor = layout.current.logo;
    const restoredScroll = measuredScrollY.current - scrollY;
    // Retain the origin until the canvas consumes it. Its React root can
    // commit the home scene after the first matching DOM measurement.
    let returnOrigin = !open && isMobile ? layout.current.returnOrigin : null;
    if (startsReturn) {
      returnOrigin =
        previousAnchor && restoredScroll > 0
          ? new DOMRect(
              previousAnchor.x,
              previousAnchor.y + restoredScroll,
              previousAnchor.width,
              previousAnchor.height,
            )
          : null;
    }
    layout.current = {
      cards,
      returnOrigin,
      logo: rect(
        open
          ? '.neural-panel-shell [data-logo-anchor]'
          : '.neural-navigation [data-logo-anchor]',
      ),
      core: active
        ? rect(`[data-panel="${active}"] .neural-panel-title`)
        : null,
    };
    measuredMode.current = current.current;
    measuredScrollY.current = scrollY;
  }, [mobile]);

  return { layout, measure };
}
