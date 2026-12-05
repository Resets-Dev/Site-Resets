import { useEffect, useState } from 'react';

export function useFloatingContact() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const contact = document.getElementById('contato');
    if (!contact || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(([entry]) =>
      setHidden(entry.isIntersecting),
    );
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  return hidden;
}
