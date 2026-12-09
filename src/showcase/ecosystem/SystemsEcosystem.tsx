import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ServiceIcon } from '../../components/ServiceIcon';
import { ecosystemProducts, type EcosystemProduct } from './products';
import type { EcosystemSceneController } from './ecosystemScene';
import './ecosystem.css';

const ShowcaseWindow = lazy(() => import('../ShowcaseWindow'));

interface SystemsEcosystemProps {
  serviceUrl: string;
  originCard: RefObject<HTMLElement | null>;
  onDetached: (detached: boolean) => void;
  onClose: () => void;
}

interface LinkLine {
  id: string;
  d: string;
  length: number;
  accent: string;
}

export default function SystemsEcosystem({
  serviceUrl,
  originCard,
  onDetached,
  onClose,
}: SystemsEcosystemProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const webglHostRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const productButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeOriginRef = useRef<HTMLButtonElement | null>(null);
  const sceneRef = useRef<EcosystemSceneController | null>(null);
  const scenePaused = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);

  const [activeProduct, setActiveProduct] = useState<EcosystemProduct | null>(
    null,
  );
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [lines, setLines] = useState<LinkLine[]>([]);

  const computeLines = useCallback(() => {
    const rig = rigRef.current;
    const core = coreRef.current;
    if (!rig || !core) return;
    const rigRect = rig.getBoundingClientRect();
    if (!rigRect.width || !rigRect.height) return;

    const coreRect = core.getBoundingClientRect();
    const cx = coreRect.left - rigRect.left + coreRect.width / 2;
    const cy = coreRect.top - rigRect.top + coreRect.height / 2;

    const computed: LinkLine[] = [];
    for (const product of ecosystemProducts) {
      const btn = productButtonRefs.current[product.id];
      if (!btn) continue;
      const bRect = btn.getBoundingClientRect();
      const emblem = btn.querySelector('.eco-product-emblem');
      const eRect = emblem ? emblem.getBoundingClientRect() : bRect;

      const px = eRect.left - rigRect.left + eRect.width / 2;
      const py = eRect.top - rigRect.top + eRect.height / 2;
      const dx = px - cx;
      const dy = py - cy;
      const isVerticalStack = Math.abs(dx) < Math.abs(dy) * 0.35;

      let sx: number;
      let sy: number;
      let ex: number;
      let ey: number;
      let d: string;

      if (isVerticalStack) {
        // Mobile vertical layout: clean beam from top edge of core to below caption
        sx = cx;
        sy =
          dy < 0
            ? coreRect.top - rigRect.top
            : coreRect.bottom - rigRect.top;
        ex = px;
        ey =
          dy < 0
            ? bRect.bottom - rigRect.top + 8
            : bRect.top - rigRect.top - 8;
        const midY = (sy + ey) / 2;
        d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${sx.toFixed(1)} ${midY.toFixed(1)}, ${ex.toFixed(1)} ${midY.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
      } else {
        // Desktop / tablet spatial quadrants: curve from core perimeter to golden emblem
        const dist = Math.hypot(dx, dy) || 1;
        const coreOffsetX =
          Math.sign(dx) * Math.min(Math.abs(dx) * 0.48, coreRect.width * 0.46);
        const coreOffsetY =
          Math.sign(dy) * Math.min(Math.abs(dy) * 0.48, coreRect.height * 0.44);
        sx = cx + coreOffsetX;
        sy = cy + coreOffsetY;
        ex = px - (dx / dist) * (eRect.width * 0.52);
        ey = py - (dy / dist) * (eRect.height * 0.52);
        const c1x = sx + (ex - sx) * 0.45;
        const c1y = sy + (ey - sy) * 0.14;
        const c2x = sx + (ex - sx) * 0.58;
        const c2y = ey - (ey - sy) * 0.16;
        d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
      }

      computed.push({
        id: product.id,
        d,
        length: Math.max(Math.hypot(ex - sx, ey - sy) * 1.15, 80),
        accent: product.accent,
      });
    }
    setLines(computed);
  }, []);

  const handleClose = useCallback(() => {
    if (closingRef.current || activeProduct) return;
    closingRef.current = true;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const core = coreRef.current;
    const backdrop = backdropRef.current;
    const hud = hudRef.current;
    const source = originCard.current;
    const rig = rigRef.current;

    if (reduced || !core || !source) {
      onDetached(false);
      onClose();
      return;
    }

    timelineRef.current?.kill();

    // Reset any active 3D stage tilt before flying back to the original card
    if (rig) {
      rig.style.setProperty('--stage-rx', '0deg');
      rig.style.setProperty('--stage-ry', '0deg');
    }

    const coreRect = core.getBoundingClientRect();
    const targetRect = source.getBoundingClientRect();
    const dx =
      targetRect.left +
      targetRect.width / 2 -
      (coreRect.left + coreRect.width / 2);
    const dy =
      targetRect.top +
      targetRect.height / 2 -
      (coreRect.top + coreRect.height / 2);
    const scaleX = Math.min(
      Math.max(targetRect.width / Math.max(coreRect.width, 1), 0.65),
      1.35,
    );
    const scaleY = Math.min(
      Math.max(targetRect.height / Math.max(coreRect.height, 1), 0.65),
      1.35,
    );

    const nodes = rootRef.current?.querySelectorAll('.eco-node') ?? [];
    const paths = svgRef.current?.querySelectorAll('.eco-link-path') ?? [];
    const pulses = svgRef.current?.querySelectorAll('.eco-link-pulse') ?? [];

    timelineRef.current = gsap
      .timeline({
        onComplete: () => {
          onDetached(false);
          onClose();
        },
      })
      .to(
        nodes,
        {
          opacity: 0,
          scale: 0.68,
          y: 16,
          duration: 0.28,
          ease: 'power2.in',
        },
        0,
      )
      .to(
        [paths, pulses],
        {
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in',
        },
        0,
      )
      .to(
        hud,
        {
          opacity: 0,
          y: -10,
          duration: 0.24,
          ease: 'power2.in',
        },
        0,
      )
      .to(
        core,
        {
          x: dx,
          y: dy,
          scaleX,
          scaleY,
          rotateX: 4,
          duration: 0.56,
          ease: 'power3.inOut',
        },
        0.12,
      )
      .to(
        backdrop,
        {
          opacity: 0,
          duration: 0.48,
          ease: 'power2.inOut',
        },
        0.18,
      );
  }, [activeProduct, onClose, onDetached, originCard]);

  // Mount Three.js spatial background lazily & dispose completely on unmount
  useEffect(() => {
    let active = true;
    const host = webglHostRef.current;
    if (!host) return;

    void import('./ecosystemScene').then(({ createEcosystemScene }) => {
      if (!active || !webglHostRef.current) return;
      sceneRef.current = createEcosystemScene(webglHostRef.current, () => {
        if (active) setSceneReady(true);
      });
      sceneRef.current?.setPaused(scenePaused.current);
    }).catch(() => {
      // The CSS backdrop is available before the optional renderer loads.
    });

    return () => {
      active = false;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Pause background 3D rendering while GCI demo window is open on top
  useLayoutEffect(() => {
    scenePaused.current = Boolean(activeProduct);
    sceneRef.current?.setPaused(scenePaused.current);
  }, [activeProduct]);

  // Lock page scroll and wire ESC / resize while interactive ecosystem is open
  useEffect(() => {
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !activeProduct) {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const rig = rigRef.current;
    const observer = rig ? new ResizeObserver(computeLines) : null;
    if (rig && observer) observer.observe(rig);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      observer?.disconnect();
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [activeProduct, computeLines, handleClose]);

  // Cinematic continuous entrance from the original Sistemas & Web card
  useLayoutEffect(() => {
    const core = coreRef.current;
    const backdrop = backdropRef.current;
    const hud = hudRef.current;
    const source = originCard.current;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    onDetached(true);
    computeLines();
    closeBtnRef.current?.focus({ preventScroll: true });

    if (reduced || !core || !source) {
      return () => {
        onDetached(false);
      };
    }

    const sourceRect = source.getBoundingClientRect();
    const coreRect = core.getBoundingClientRect();
    const startX =
      sourceRect.left +
      sourceRect.width / 2 -
      (coreRect.left + coreRect.width / 2);
    const startY =
      sourceRect.top +
      sourceRect.height / 2 -
      (coreRect.top + coreRect.height / 2);
    const startScaleX = Math.min(
      Math.max(sourceRect.width / Math.max(coreRect.width, 1), 0.65),
      1.35,
    );
    const startScaleY = Math.min(
      Math.max(sourceRect.height / Math.max(coreRect.height, 1), 0.65),
      1.35,
    );

    const nodes = rootRef.current?.querySelectorAll('.eco-node') ?? [];

    gsap.set(backdrop, { opacity: 0 });
    gsap.set(hud, { opacity: 0, y: -12 });
    gsap.set(nodes, { opacity: 0, scale: 0.62, y: 18 });
    gsap.set(core, {
      x: startX,
      y: startY,
      scaleX: startScaleX,
      scaleY: startScaleY,
      rotateX: 7,
      rotateY: -5,
      transformOrigin: 'center center',
    });

    const tl = gsap.timeline({
      onComplete: () => {
        computeLines();
      },
    });
    timelineRef.current = tl;

    tl.to(
      backdrop,
      { opacity: 1, duration: 0.56, ease: 'power2.out' },
      0,
    )
      .to(
        core,
        {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          rotateX: 0,
          rotateY: 0,
          duration: 0.78,
          ease: 'power3.inOut',
          clearProps: 'transform',
        },
        0,
      )
      .to(
        hud,
        { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
        0.34,
      )
      .to(
        nodes,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.64,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        },
        0.56,
      );

    return () => {
      tl.kill();
      onDetached(false);
    };
  }, [computeLines, onDetached, originCard]);

  // Animate connection SVG strokes whenever lines are computed on entrance
  useEffect(() => {
    if (!lines.length || !svgRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const paths = svgRef.current.querySelectorAll<SVGPathElement>(
      '.eco-link-path',
    );
    const pulses = svgRef.current.querySelectorAll<SVGElement>(
      '.eco-link-pulse',
    );
    paths.forEach((path) => {
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len, opacity: 0.2 },
        {
          strokeDashoffset: 0,
          opacity: 1,
          duration: 0.72,
          delay: 0.36,
          ease: 'power2.inOut',
          clearProps: 'strokeDasharray,strokeDashoffset',
        },
      );
    });
    gsap.fromTo(
      pulses,
      { opacity: 0 },
      { opacity: 1, duration: 0.4, delay: 0.85, ease: 'power2.out' },
    );
  }, [lines.length]);

  function onStagePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (
      activeProduct ||
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    if (rigRef.current) {
      rigRef.current.style.setProperty('--stage-rx', `${(-ny * 5.2).toFixed(2)}deg`);
      rigRef.current.style.setProperty('--stage-ry', `${(nx * 6.5).toFixed(2)}deg`);
    }
    sceneRef.current?.setPointer(nx, ny);
  }

  function onStagePointerLeave() {
    if (rigRef.current) {
      rigRef.current.style.setProperty('--stage-rx', '0deg');
      rigRef.current.style.setProperty('--stage-ry', '0deg');
    }
    sceneRef.current?.setPointer(0, 0);
  }

  function onProductPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const el = event.currentTarget;
    const bounds = el.getBoundingClientRect();
    const rx = (0.5 - (event.clientY - bounds.top) / bounds.height) * 18;
    const ry = ((event.clientX - bounds.left) / bounds.width - 0.5) * 18;
    el.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
  }

  function onProductPointerLeave(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.style.removeProperty('--tilt-x');
    event.currentTarget.style.removeProperty('--tilt-y');
    setHoveredProductId(null);
  }

  function openProduct(product: EcosystemProduct) {
    if (rigRef.current) {
      rigRef.current.style.setProperty('--stage-rx', '0deg');
      rigRef.current.style.setProperty('--stage-ry', '0deg');
    }
    sceneRef.current?.setPointer(0, 0);
    activeOriginRef.current = productButtonRefs.current[product.id] ?? null;
    setActiveProduct(product);
  }

  return createPortal(
    <div
      ref={rootRef}
      className="eco-portal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eco-core-title"
      data-lenis-prevent
      onPointerMove={onStagePointerMove}
      onPointerLeave={onStagePointerLeave}
    >
      <div
        ref={backdropRef}
        className="eco-backdrop"
        onClick={handleClose}
        aria-hidden="true"
      >
        <div className="eco-backdrop__glow eco-backdrop__glow--core" />
        <div className="eco-backdrop__glow eco-backdrop__glow--gci" />
        <div
          ref={webglHostRef}
          className={
            sceneReady ? 'eco-backdrop__webgl is-ready' : 'eco-backdrop__webgl'
          }
        />
      </div>

      <div ref={hudRef} className="eco-hud">
        <div className="eco-hud__context">
          <span className="eco-hud__dot" aria-hidden="true" />
          <span className="eco-hud__label--full">
            Ecossistema Resets · Produtos
          </span>
          <span className="eco-hud__label--short">Produtos Resets</span>
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          className="eco-close"
          onClick={handleClose}
          aria-label="Voltar para a página inicial"
        >
          <span>Voltar</span>
          <span className="eco-close__key" aria-hidden="true">
            ESC
          </span>
        </button>
      </div>

      <div ref={rigRef} className="eco-rig">
        <svg
          ref={svgRef}
          className="eco-connections"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="eco-link-grad"
              x1="100%"
              y1="100%"
              x2="0%"
              y2="0%"
            >
              <stop offset="0%" stopColor="rgba(167, 185, 236, 0.85)" />
              <stop offset="68%" stopColor="rgba(167, 185, 236, 0.45)" />
              <stop offset="100%" stopColor="rgba(229, 184, 75, 0.92)" />
            </linearGradient>
            <filter id="eco-line-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {lines.map((line) => {
            const isHighlighted = hoveredProductId === line.id;
            return (
              <g
                key={line.id}
                className={
                  isHighlighted ? 'eco-link-group is-active' : 'eco-link-group'
                }
              >
                <path
                  d={line.d}
                  className="eco-link-path eco-link-path--aura"
                  stroke="url(#eco-link-grad)"
                  filter="url(#eco-line-glow)"
                />
                <path
                  d={line.d}
                  className="eco-link-path eco-link-path--trace"
                  stroke="url(#eco-link-grad)"
                />
                <circle r="3.2" className="eco-link-pulse" fill={line.accent}>
                  <animateMotion
                    dur="3.6s"
                    repeatCount="indefinite"
                    path={line.d}
                  />
                </circle>
              </g>
            );
          })}
        </svg>

        <div ref={coreRef} className="eco-core">
          <span className="eco-core__motif" aria-hidden="true" />
          <div className="eco-core__head">
            <span className="eco-core__icon">
              <ServiceIcon service="sistemas" size={24} />
            </span>
            <span className="eco-core__tag">Web &amp; Software</span>
          </div>
          <div className="eco-core__body">
            <h2 id="eco-core-title">Sistemas &amp; Web</h2>
            <p>
              Sistemas próprios e soluções sob medida desenhadas para operar na
              rotina real.
            </p>
          </div>
          <div className="eco-core__foot">
            <Link
              to={serviceUrl}
              className="eco-core__service-link"
              onClick={() => {
                onDetached(false);
                onClose();
              }}
            >
              Explorar serviço <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        {ecosystemProducts.map((product) => (
          <div
            key={product.id}
            className={`eco-node eco-node--${product.slot}`}
          >
            <button
              ref={(el) => {
                productButtonRefs.current[product.id] = el;
              }}
              type="button"
              className="eco-product-trigger"
              aria-label={`Abrir demonstração do ${product.name}`}
              aria-haspopup="dialog"
              aria-expanded={activeProduct?.id === product.id}
              onClick={() => openProduct(product)}
              onPointerEnter={() => setHoveredProductId(product.id)}
              onPointerMove={onProductPointerMove}
              onPointerLeave={onProductPointerLeave}
              onFocus={() => setHoveredProductId(product.id)}
              onBlur={() => setHoveredProductId(null)}
            >
              <span className="eco-product-aura" aria-hidden="true" />
              <span className="showcase-launcher__icon eco-product-emblem">
                <img
                  className="eco-product-emblem__img"
                  src={product.logo}
                  alt={product.name}
                  width={132}
                  height={132}
                />
              </span>
              <span className="eco-product-caption">
                <strong>{product.name}</strong>
                <span>{product.subtitle}</span>
              </span>
            </button>
          </div>
        ))}
      </div>

      {activeProduct && (
        <Suspense
          fallback={
            <div className="eco-loading" role="status">
              Abrindo {activeProduct.name}…
            </div>
          }
        >
          <ShowcaseWindow
            product={activeProduct}
            origin={activeOriginRef}
            onClose={() => {
              const targetBtn = activeOriginRef.current;
              setActiveProduct(null);
              requestAnimationFrame(() => {
                targetBtn?.focus({ preventScroll: true });
              });
            }}
          />
        </Suspense>
      )}
    </div>,
    document.body,
  );
}
