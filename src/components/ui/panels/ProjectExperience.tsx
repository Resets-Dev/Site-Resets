import { lazy, Suspense, useRef, useState } from 'react';
import { ArrowUpRight, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';
import { siteContent, type SystemItem } from '../../../data/content';
import type { SoundFx } from '../../../hooks/useSoundFx';
import gciLogo from '../../../assets/showcase/gci.png';
import type { ShowcaseProduct } from '../../../showcase/ShowcaseLauncher';
import { ecosystemProducts } from '../../../showcase/ecosystem/products';
const ShowcaseWindow = lazy(() => import('../../../showcase/ShowcaseWindow'));
const MobilePrototype = lazy(() =>
  import('../../../showcase/MobilePreview').then((m) => ({
    default: m.MobilePrototype,
  })),
);
const gci = ecosystemProducts[0];
const dw: ShowcaseProduct = {
  name: 'DW Engenharia',
  logo: '/showcase/dw/dw-monograma.webp',
  App: lazy(() => import('../../../showcase/DwPreview')),
};
const mobile: ShowcaseProduct = {
  name: 'GCI Consulta',
  logo: gciLogo,
  App: lazy(() => import('../../../showcase/MobilePreview')),
};

export function ProjectExperience({
  isMobile,
  sound,
  onRequestQuote,
  onRequestDemo,
}: {
  isMobile: boolean;
  sound: SoundFx;
  onRequestQuote: (type: string, title: string) => void;
  onRequestDemo: (system: SystemItem) => void;
}) {
  const [selected, setSelected] = useState<ShowcaseProduct | null>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  const products = isMobile ? [mobile] : [gci, dw];
  const ids = isMobile ? ['gci-consulta'] : ['gci-juridico', 'dw-engenharia'];
  return (
    <div
      className={`project-experience ${isMobile ? 'project-experience--mobile' : ''}`}
    >
      <div className="project-orbit">
        <svg
          className="project-links"
          viewBox="0 0 1000 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {(isMobile
            ? ['M500 0 C500 65 210 45 210 175', 'M500 0 C500 55 750 20 750 150']
            : ['M500 0 C500 75 250 40 250 150', 'M500 0 C500 75 750 40 750 150']
          ).map((d, i) => (
            <g
              key={d}
              className={isMobile ? 'project-link-desktop' : undefined}
            >
              <motion.path
                d={d}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, delay: i * 0.12 }}
              />
              <path d={d} className="neural-signal" />
            </g>
          ))}
          {isMobile && (
            <g className="project-link-portrait">
              <motion.path
                d="M500 0 Q500 20 100 160"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7 }}
              />
              <path d="M500 0 Q500 20 100 160" className="neural-signal" />
            </g>
          )}
        </svg>
        {products.map((product, i) => {
          const system = siteContent.systems.find((s) => s.id === ids[i])!;
          return (
            <motion.article
              key={product.name}
              className="project-node"
              style={
                {
                  '--project-accent': system.accentColor,
                } as React.CSSProperties
              }
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.15 + i * 0.12 }}
            >
              <button
                type="button"
                className="project-trigger"
                aria-label={`Explorar ${product.name}`}
                aria-haspopup="dialog"
                aria-expanded={selected === product}
                onMouseEnter={sound.playHover}
                onClick={(event) => {
                  origin.current = event.currentTarget;
                  sound.playExpand();
                  setSelected(product);
                }}
              >
                <span
                  className={`showcase-launcher__icon project-emblem ${product === dw ? 'project-emblem--dw' : ''}`}
                >
                  <img src={product.logo} alt="" />
                  {isMobile && (
                    <Smartphone className="project-mobile-icon" size={25} />
                  )}
                </span>
                <span className="project-node-code">
                  <i aria-hidden="true" />
                  {system.code}
                </span>
                <span className="project-node-title">
                  {product.name}
                  <ArrowUpRight size={17} />
                </span>
                <span className="project-category">{system.category}</span>
                {isMobile && (
                  <span className="project-status">Prévia conceitual</span>
                )}
                <span className="project-launch-label">
                  {isMobile
                    ? 'Navegar pelo aplicativo'
                    : product === dw
                      ? 'Conhecer o projeto'
                      : 'Experimentar sistema'}{' '}
                  <ArrowUpRight size={15} />
                </span>
              </button>
              <div className="project-description">
                <p>{system.tagline}</p>
                <details
                  className="project-detail"
                  open={
                    !isMobile && window.matchMedia('(min-width: 768px)').matches
                  }
                >
                  <summary>Sobre o projeto</summary>
                  <p>{system.problemSolved}</p>
                  <p className="project-stack">{system.stack.join(' · ')}</p>
                </details>
                <div className="project-actions">
                  {system.url && (
                    <a
                      href={system.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visitar site <ArrowUpRight size={14} />
                    </a>
                  )}
                  <button onClick={() => onRequestDemo(system)}>
                    Conversar sobre o projeto <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
        {isMobile && (
          <motion.div
            className="project-device-preview"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22 }}
          >
            <div className="project-device-label">
              <i /> GCI CONSULTA // NAVEGAÇÃO
            </div>
            <Suspense fallback={<p role="status">Preparando protótipo…</p>}>
              <MobilePrototype compact />
            </Suspense>
            <p>
              Protótipo navegável com dados ilustrativos. Interface final
              indisponível no portfólio.
            </p>
          </motion.div>
        )}
      </div>
      <div className="project-service">
        <div>
          <h3>
            {isMobile
              ? 'Aplicativos sob medida'
              : 'Sistemas e sites personalizados'}
          </h3>
          <p>
            {isMobile
              ? 'Desenvolvemos aplicativos para clientes e equipes em campo, com interfaces pensadas para o uso no celular.'
              : 'Desenvolvemos sistemas que organizam a operação da sua empresa e sites que comunicam sua marca, com escopo e experiência definidos conforme suas necessidades.'}
          </p>
        </div>
        <button
          className="neural-primary"
          onClick={() =>
            onRequestQuote(
              isMobile ? 'Aplicativo Mobile' : 'Sistema Web Sob Medida',
              isMobile ? 'um aplicativo mobile' : 'um sistema ou site',
            )
          }
        >
          Iniciar projeto <ArrowUpRight size={16} />
        </button>
      </div>
      {selected && (
        <Suspense fallback={<p role="status">Preparando demonstração…</p>}>
          <ShowcaseWindow
            product={selected}
            origin={origin}
            onClose={() => {
              sound.playExpand(false);
              setSelected(null);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
