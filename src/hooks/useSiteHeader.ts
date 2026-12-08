import { useEffect, useRef, useState } from 'react';

const sections = [
  'home',
  'servicos',
  'projetos',
  'fundadores',
  'equipe',
  'sobre',
  'contato',
];

export function useSiteHeader(isHome: boolean, pathname: string) {
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    setReady(true);
    const media = window.matchMedia('(min-width: 861px)');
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
    const updateScroll = () => {
      setScrolled(window.scrollY > 24);
      if (progress.current) {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;
        const ratio =
          scrollable > 0
            ? Math.min(1, Math.max(0, window.scrollY / scrollable))
            : 0;
        progress.current.style.transform = `scaleX(${ratio})`;
      }
    };
    updateScroll();
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', onEscape);
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    media.addEventListener('change', close);

    return () => {
      document.removeEventListener('click', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', onEscape);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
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
      { rootMargin: '-18% 0px -55% 0px' },
    );
    for (const id of sections) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [isHome, pathname]);

  return { menu, toggle, progress, ready, open, setOpen, scrolled, active };
}
