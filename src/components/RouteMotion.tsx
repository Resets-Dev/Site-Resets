import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { homePath } from '../config/site';
import { scrollToPagePosition } from '../services/pageScroll';

function focusDestination(element: HTMLElement | null) {
  if (!element) return;
  if (!element.hasAttribute('tabindex')) {
    element.setAttribute('tabindex', '-1');
    element.addEventListener(
      'blur',
      () => element.removeAttribute('tabindex'),
      { once: true },
    );
  }
  element.focus({ preventScroll: true });
}

export function RouteMotion() {
  const { pathname, key, hash } = useLocation();
  const page = pathname === homePath ? '/' : pathname;
  const navigation = useNavigationType();
  const current = useRef<{ key: string; page: string }>(null);
  const positions = useRef(new Map<string, number>());
  const [curtain, setCurtain] = useState<string>();

  useEffect(() => {
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    function savePosition() {
      if (current.current)
        positions.current.set(current.current.key, window.scrollY);
    }
    window.addEventListener('scroll', savePosition, { passive: true });
    return () => {
      window.removeEventListener('scroll', savePosition);
      window.history.scrollRestoration = restoration;
    };
  }, []);

  useLayoutEffect(() => {
    const previous = current.current;
    const changedPage = previous && previous.page !== page;
    current.current = { key, page };

    let target: HTMLElement | null = null;
    if (hash) {
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        target = document.getElementById(hash.slice(1));
      }
    }
    const stored =
      navigation === 'POP' ? positions.current.get(key) : undefined;
    if (stored !== undefined) {
      scrollToPagePosition(stored);
    } else if (target) {
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      scrollToPagePosition(
        target.getBoundingClientRect().top + window.scrollY - margin,
      );
    } else if (previous) {
      scrollToPagePosition(0);
    }

    if (previous && (changedPage || target))
      focusDestination(target ?? document.querySelector('main'));
    if (
      changedPage &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      setCurtain(key);
  }, [page, key, hash, navigation]);

  return curtain ? (
    <div
      key={curtain}
      className="route-curtain"
      aria-hidden="true"
      onAnimationEnd={() => setCurtain(undefined)}
    />
  ) : null;
}
