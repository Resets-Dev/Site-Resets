import type Lenis from 'lenis';

let activeScroll: Lenis | undefined;

export function registerPageScroll(lenis: Lenis) {
  activeScroll = lenis;
  return () => {
    if (activeScroll === lenis) activeScroll = undefined;
  };
}

export function scrollToPagePosition(top: number) {
  if (activeScroll) {
    activeScroll.scrollTo(top, { immediate: true, force: true });
  } else {
    window.scrollTo({ top, behavior: 'instant' });
  }
}
