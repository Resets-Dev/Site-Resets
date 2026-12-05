import { Outlet, useLocation } from 'react-router-dom';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useReveal } from '../hooks/useReveal';

export function SiteLayout({
  variant,
  title,
  description,
}: {
  variant: 'home' | 'service' | 'quote';
  title: string;
  description: string;
}) {
  const { pathname } = useLocation();
  useReveal(pathname);

  return (
    <div className={variant === 'home' ? 'home-editorial' : undefined}>
      <title>{title}</title>
      <meta name="description" content={description} />
      {variant === 'home' && (
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
      )}
      <SiteHeader variant={variant} pathname={pathname} />
      <Outlet />
      <SiteFooter compact={variant === 'quote'} />
    </div>
  );
}
