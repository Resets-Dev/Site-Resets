import { lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

const SystemsEcosystem = lazy(
  () => import('../../showcase/ecosystem/SystemsEcosystem'),
);

export function GciService({
  url,
  children,
}: {
  url: string;
  children: ReactNode;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [detached, setDetached] = useState(false);

  return (
    <li className="home-service-item home-service-feature">
      <article
        ref={cardRef}
        className="home-service-link home-service-link--interactive"
        data-service="sistemas"
        data-detached={detached || undefined}
      >
        <button
          ref={triggerRef}
          type="button"
          className="home-service-card__trigger"
          aria-label="Abrir ambiente interativo de Sistemas & Web"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        />
        {children}
        <span className="home-service-card__foot">
          <Link to={url} className="home-service-card__details-link">
            <span>Explorar serviço</span>
            <span className="home-service-link__arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </span>
      </article>

      {open && (
        <Suspense fallback={null}>
          <SystemsEcosystem
            serviceUrl={url}
            originCard={cardRef}
            onDetached={setDetached}
            onClose={() => {
              setOpen(false);
              requestAnimationFrame(() =>
                triggerRef.current?.focus({ preventScroll: true }),
              );
            }}
          />
        </Suspense>
      )}
    </li>
  );
}
