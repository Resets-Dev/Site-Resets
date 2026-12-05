import { useEffect } from 'react';

export function useReveal(pathname: string) {
  useEffect(() => {
    const nodes = document.querySelectorAll('.reveal');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('in-view'));
      return;
    }

    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.classList.add('in-view');
          if (!motion.matches && typeof target.animate === 'function') {
            const animation = target.animate(
              [
                { opacity: 0, transform: 'translateY(14px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' },
            );
            animations.add(animation);
            animation.onfinish = () => {
              animations.delete(animation);
            };
          }
          observer.unobserve(target);
        }
      },
      { threshold: 0.15 },
    );

    nodes.forEach((node) => observer.observe(node));
    function reduceMotion() {
      if (!motion.matches) return;
      animations.forEach((animation) => animation.cancel());
      animations.clear();
      nodes.forEach((node) => node.classList.add('in-view'));
      observer.disconnect();
    }

    motion.addEventListener('change', reduceMotion);
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
      motion.removeEventListener('change', reduceMotion);
    };
  }, [pathname]);
}
