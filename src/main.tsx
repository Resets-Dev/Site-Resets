import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { homePath } from './config/site';
import './styles/index.css';

const root = document.getElementById('root')!;
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

const pathname = window.location.pathname;
const serverPath = pathname === '/' ? homePath : pathname;

if (root.dataset.prerenderPath === serverPath) hydrateRoot(root, app);
else createRoot(root).render(app);
