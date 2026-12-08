import { Link, useLinkClickHandler } from 'react-router-dom';
import type { ComponentPropsWithoutRef } from 'react';
import { homePath, quotePath } from '../config/site';
import { useSiteHeader } from '../hooks/useSiteHeader';
import { trackEvent } from '../services/analytics';
import { BrandMark } from './BrandMark';

const homeLinks = [
  ['home', 'Início'],
  ['servicos', 'Serviços'],
  ['projetos', 'Projetos'],
  ['fundadores', 'Fundadores'],
  ['sobre', 'Sobre'],
] as const;

const innerLinks = [
  ['', 'Início'],
  ['servicos', 'Serviços'],
  ['projetos', 'Projetos'],
  ['fundadores', 'Fundadores'],
  ['contato', 'Contato'],
] as const;

function HeaderLink({
  href,
  onClick,
  ...props
}: ComponentPropsWithoutRef<'a'> & { href: string }) {
  const follow = useLinkClickHandler<HTMLAnchorElement>(href);
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) follow(event);
      }}
    />
  );
}

export function SiteHeader({
  variant,
  pathname,
}: {
  variant: 'home' | 'service' | 'quote' | 'legal' | 'admin';
  pathname: string;
}) {
  const isHome = variant === 'home';
  const { menu, toggle, progress, ready, open, setOpen, scrolled, active } =
    useSiteHeader(isHome, pathname);
  const close = () => setOpen(false);

  return (
    <header
      className={[
        ready && 'menu-ready',
        scrolled && 'is-scrolled',
        open && 'is-open',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="wrap nav">
        <HeaderLink
          href={isHome ? '#home' : homePath}
          onClick={close}
          className="brand"
          aria-label="Resets, início"
        >
          <BrandMark className="mark" />
          <span>RESETS</span>
        </HeaderLink>

        <nav
          className={open ? 'menu open' : 'menu'}
          ref={menu}
          id="menu"
          aria-label="Menu principal"
        >
          {(isHome ? homeLinks : innerLinks).map(([id, label]) => {
            const current =
              (isHome &&
                (active === id ||
                  (id === 'fundadores' && active === 'equipe'))) ||
              (variant === 'service' && id === 'servicos');

            return (
              <HeaderLink
                key={id || 'root'}
                href={(isHome ? '' : homePath) + (id ? '#' + id : '')}
                onClick={close}
                className={current ? 'is-active' : undefined}
                aria-current={current ? 'location' : undefined}
              >
                {label}
              </HeaderLink>
            );
          })}
          {variant !== 'quote' && (
            <Link
              to={quotePath}
              onClick={() => {
                close();
                trackEvent('quote_start', { source: 'header_cta' });
              }}
              className="nav-contact"
            >
              Solicitar orçamento
              <span className="nav-contact__arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          )}
        </nav>

        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          id="menuToggle"
          aria-controls="menu"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg
            viewBox="0 0 24 24"
            width={22}
            height={22}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>
      <span className="scroll-progress" ref={progress} aria-hidden="true" />
    </header>
  );
}
