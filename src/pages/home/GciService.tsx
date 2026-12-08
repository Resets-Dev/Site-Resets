import { lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import { trackEvent } from '../../services/analytics';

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
        {children}

        <div className="home-service-card__ecosystem-bar">
          <button
            ref={triggerRef}
            type="button"
            className="home-service-card__ecosystem-btn"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => {
              trackEvent('service_interact', {
                service: 'sistemas',
                source: 'open_3d_ecosystem',
              });
              setOpen(true);
            }}
          >
            <span className="home-service-card__ecosystem-dot" aria-hidden="true" />
            Explorar ecossistema interativo 3D
            <span aria-hidden="true">↗</span>
          </button>
        </div>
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
