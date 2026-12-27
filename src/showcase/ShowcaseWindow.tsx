import {
  Suspense,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { ArrowLeft, Maximize2, Minimize2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { ShowcaseProduct } from './ShowcaseLauncher';
import './window.css';

gsap.registerPlugin(Flip);

export default function ShowcaseWindow({
  product,
  origin,
  onClose,
}: {
  product: ShowcaseProduct;
  origin: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const emblem = useRef<HTMLImageElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const animation = useRef<gsap.core.Timeline>(null);
  const closing = useRef(false);
  const finishFrame = useRef(0);
  const touchClose = useRef<number | undefined>(undefined);
  const touchStart = useRef<{ id: number; x: number; y: number }>(null);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const shell = frame.current;
    const anchor = origin.current?.querySelector('.showcase-launcher__icon');
    if (
      !shell ||
      !anchor ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onClose();
      return;
    }
    animation.current?.progress(1).kill();
    const destination = Flip.fit(shell, anchor, {
      getVars: true,
      scale: false,
    });
    animation.current = gsap
      .timeline({
        onComplete: () => {
          finishFrame.current = requestAnimationFrame(() => {
            finishFrame.current = requestAnimationFrame(onClose);
          });
        },
      })
      .to(content.current, { opacity: 0, duration: 0.14 }, 0)
      .to(emblem.current, { opacity: 1, duration: 0.19 }, 0.1)
      .to(
        curtain.current,
        { opacity: 0, duration: 0.45, ease: 'power2.inOut' },
        0,
      )
      .to(
        shell,
        {
          ...destination,
          borderRadius: 10,
          duration: 0.47,
          ease: 'power3.inOut',
        },
        0,
      );
  }, [onClose, origin]);

  useLayoutEffect(() => {
    const surface = dialog.current;
    const shell = frame.current;
    if (!surface || !shell) return;
    surface.showModal();
    dismiss.current?.focus({ preventScroll: true });
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const anchor = origin.current?.querySelector('.showcase-launcher__icon');
    if (anchor && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Flip.fit(shell, anchor, { scale: false });
      const start = Flip.getState(shell);
      gsap.set(shell, { clearProps: 'transform,width,height' });
      gsap.set([content.current, curtain.current], { opacity: 0 });
      gsap.set(emblem.current, { opacity: 1 });
      animation.current = gsap
        .timeline()
        .add(
          Flip.from(start, {
            duration: 0.66,
            ease: 'power3.inOut',
            scale: false,
          }),
          0,
        )
        .fromTo(
          shell,
          { borderRadius: 10 },
          { borderRadius: 18, clearProps: 'borderRadius', duration: 0.58 },
          0,
        )
        .to(
          curtain.current,
          { opacity: 1, duration: 0.41, ease: 'power2.out' },
          0,
        )
        .to(emblem.current, { opacity: 0, duration: 0.22 }, 0.31)
        .to(content.current, { opacity: 1, duration: 0.29 }, 0.39);
    }
    return () => {
      cancelAnimationFrame(finishFrame.current);
      window.clearTimeout(touchClose.current);
      animation.current?.kill();
      surface.close();
      origin.current?.focus({ preventScroll: true });
      document.documentElement.style.overflow = previous;
    };
  }, [origin]);

  return createPortal(
    <dialog
      ref={dialog}
      className="showcase-dialog"
      aria-label={product.name + ' — demonstração'}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div
        ref={curtain}
        className="showcase-curtain"
        aria-hidden="true"
        onClick={close}
      />
      <div
        ref={frame}
        className={`showcase-window ${expanded ? 'is-maximized' : ''}`}
      >
        <img
          ref={emblem}
          className="showcase-window__emblem"
          src={product.logo}
          alt=""
          aria-hidden="true"
        />
        <div ref={content} className="showcase-window__content">
          <div className="showcase-window__bar">
            <button
              ref={dismiss}
              className="showcase-window__close"
              type="button"
              onPointerDown={(event) => {
                if (event.pointerType === 'touch')
                  touchStart.current = {
                    id: event.pointerId,
                    x: event.clientX,
                    y: event.clientY,
                  };
              }}
              onPointerCancel={() => {
                touchStart.current = null;
              }}
              onPointerUp={(event) => {
                const start = touchStart.current;
                touchStart.current = null;
                if (
                  start?.id === event.pointerId &&
                  Math.hypot(event.clientX - start.x, event.clientY - start.y) <
                    12
                )
                  touchClose.current = window.setTimeout(close, 90);
              }}
              onClick={close}
              aria-label="Fechar demonstração"
            >
              <ArrowLeft size={17} /> <span>Voltar ao módulo</span>
            </button>
            <span className="showcase-window__title">
              {product.name}
              <small>Demonstração</small>
            </span>
            <button
              type="button"
              className="showcase-window__maximize"
              aria-label={
                expanded ? 'Restaurar demonstração' : 'Expandir demonstração'
              }
              aria-pressed={expanded}
              onClick={() => {
                animation.current?.progress(1);
                setExpanded((value) => !value);
              }}
            >
              {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          </div>
          <Suspense
            fallback={
              <p className="showcase-window__loading" role="status">
                Preparando o ambiente demonstrativo…
              </p>
            }
          >
            <product.App />
          </Suspense>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
