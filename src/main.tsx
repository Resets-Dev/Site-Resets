import { StrictMode, Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/studio.css';
import './styles/neural-refinement.css';

const currentUrl = new URL(window.location.href);
if (currentUrl.searchParams.has('debug', 'performance')) {
  currentUrl.searchParams.delete('debug', 'performance');
  window.history.replaceState(window.history.state, '', currentUrl);
}
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const isPrivacy = currentUrl.pathname === '/privacidade.html';
if (isPrivacy) {
  document.title = 'Política de Privacidade — Resets Dev';
  document
    .querySelector('meta[property="og:title"]')
    ?.setAttribute('content', document.title);
  document
    .querySelector('meta[property="og:url"]')
    ?.setAttribute('content', 'https://resets.dev.br/privacidade.html');
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', 'https://resets.dev.br/privacidade.html');
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      'content',
      'Saiba como a Resets trata seus dados de contato e solicitações de orçamento conforme a LGPD.',
    );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {isPrivacy ? (
        <Suspense fallback={null}>
          <div className="neural-legal">
            <PrivacyPage />
          </div>
        </Suspense>
      ) : (
        <App />
      )}
    </MotionConfig>
  </StrictMode>,
);
