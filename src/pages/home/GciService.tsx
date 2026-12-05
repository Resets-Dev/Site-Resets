import { lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ShowcaseLauncher } from '../../showcase/ShowcaseLauncher';
import gciLogo from '../../assets/showcase/gci.png';

const gci = {
  name: 'GCI Jurídico',
  logo: gciLogo,
  App: lazy(() => import('../../showcase/gci/GciDemo')),
};

export function GciService({
  url,
  children,
}: {
  url: string;
  children: ReactNode;
}) {
  const row = useRef<HTMLLIElement>(null);
  const touch = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!revealed) return;
    function dismiss(event: PointerEvent) {
      if (
        event.target instanceof Element &&
        event.target.closest('.showcase-dialog[open]')
      )
        return;
      if (
        event.target instanceof Node &&
        !row.current?.contains(event.target)
      ) {
        setRevealed(false);
      }
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [revealed]);

  return (
    <li
      ref={row}
      className="home-service-item home-service-feature"
      data-touch-revealed={revealed || undefined}
    >
      <Link
        to={url}
        className="home-service-link"
        data-service="sistemas"
        onPointerDown={(event) => {
          touch.current = event.pointerType === 'touch';
        }}
        onPointerCancel={() => {
          touch.current = false;
        }}
        onClick={(event) => {
          const isTap = event.detail !== 0 && touch.current;
          touch.current = false;
          if (isTap && !revealed) {
            event.preventDefault();
            setRevealed(true);
          }
        }}
      >
        {children}
      </Link>
      <ShowcaseLauncher product={gci} />
      {revealed && (
        <p className="showcase-touch-hint" role="status">
          Toque no GCI para abrir a demo ou no card novamente para ver o serviço.
        </p>
      )}
    </li>
  );
}
