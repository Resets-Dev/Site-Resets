import { useEffect, useRef, useState } from 'react';

const sections = ['home', 'servicos', 'sobre', 'processo', 'contato'];

export function useSiteHeader(isHome: boolean, pathname: string) {
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    setReady(true);
    const media = window.matchMedia('(min-width: 721px)');
    const close = () => setOpen(false);
    function closeOutside(event: Event) {
      if (
        event.target instanceof Node &&
        !menu.current?.contains(event.target) &&
        !toggle.current?.contains(event.target)
      )
        close();
    }
    function onEscape(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        toggle.current?.getAttribute('aria-expanded') === 'true'
      ) {
        close();
        toggle.current.focus();
      }
    }
    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', onEscape);
    window.addEventListener('scroll', updateScroll, { passive: true });
    media.addEventListener('change', close);

    return () => {
      document.removeEventListener('click', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', onEscape);
      window.removeEventListener('scroll', updateScroll);
      media.removeEventListener('change', close);
    };
  }, []);

  useEffect(() => {
    if (!isHome || !('IntersectionObserver' in window)) return;
    setActive(window.location.hash.slice(1) || 'home');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-15% 0px -55% 0px' },
    );
    for (const id of sections) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [isHome, pathname]);

  return { menu, toggle, ready, open, setOpen, scrolled, active };
}
