import { StrictMode } from 'react';
import { MotionConfig } from 'framer-motion';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/studio.css';

const currentUrl = new URL(window.location.href);
if (currentUrl.searchParams.has('debug', 'performance')) {
  currentUrl.searchParams.delete('debug', 'performance');
  window.history.replaceState(window.history.state, '', currentUrl);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
);
