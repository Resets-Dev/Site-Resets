import {
  lazy,
  Suspense,
  useRef,
  useState,
  type ComponentType,
  type PointerEvent,
} from 'react';
import './launcher.css';

const ShowcaseWindow = lazy(() => import('./ShowcaseWindow'));

export interface ShowcaseProduct {
  name: string;
  logo: string;
  App: ComponentType;
}

export function ShowcaseLauncher({ product }: { product: ShowcaseProduct }) {
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (
      event.pointerType !== 'mouse' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    button.style.setProperty(
      '--tilt-x',
      (0.5 - (event.clientY - bounds.top) / bounds.height) * 13 + 'deg',
    );
    button.style.setProperty(
      '--tilt-y',
      ((event.clientX - bounds.left) / bounds.width - 0.5) * 13 + 'deg',
    );
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className="showcase-launcher"
        aria-label={'Abrir demonstração do ' + product.name}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onPointerMove={tilt}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty('--tilt-x');
          event.currentTarget.style.removeProperty('--tilt-y');
        }}
      >
        <span className="showcase-launcher__icon">
          <img
            className="showcase-launcher__face"
            src={product.logo}
            alt=""
            width={48}
            height={48}
            loading="lazy"
          />
        </span>
        <span className="showcase-launcher__arrow" aria-hidden="true">
          ↗
        </span>
      </button>
      {open && (
        <Suspense
          fallback={
            <span className="showcase-wait" role="status">
              Abrindo demonstração…
            </span>
          }
        >
          <ShowcaseWindow
            product={product}
            origin={button}
            onClose={() => {
              setOpen(false);
              requestAnimationFrame(() =>
                button.current?.focus({ preventScroll: true }),
              );
            }}
          />
        </Suspense>
      )}
    </>
  );
}
