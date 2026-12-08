import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RouteMotion } from './components/RouteMotion';
import { services, serviceKeys } from './config/services';
import {
  adminPath,
  homePath,
  privacyPath,
  quotePath,
  site,
} from './config/site';
import { SiteLayout } from './layouts/SiteLayout';
import { HomePage } from './pages/HomePage';
import { PrivacyPage } from './pages/PrivacyPage';
import { QuotePage } from './pages/QuotePage';
import { ServicePage } from './pages/ServicePage';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })),
);

const DesignLab = import.meta.env.DEV
  ? lazy(() => import('./design-lab/DesignLab'))
  : null;

export function App() {
  return (
    <>
      <Routes>
        {DesignLab && (
          <Route
            path="/design-lab"
            element={
              <Suspense fallback={null}>
                <DesignLab />
              </Suspense>
            }
          />
        )}

        <Route element={<SiteLayout variant="home" {...site.home} />}>
          <Route path="/" element={<HomePage />} />
          <Route path={homePath} element={<HomePage />} />
        </Route>

        <Route element={<SiteLayout variant="quote" {...site.quote} />}>
          <Route path={quotePath} element={<QuotePage />} />
          <Route path="/orcamento" element={<QuotePage />} />
        </Route>

        <Route element={<SiteLayout variant="legal" {...site.privacy} />}>
          <Route path={privacyPath} element={<PrivacyPage />} />
          <Route path="/privacidade" element={<PrivacyPage />} />
        </Route>

        <Route element={<SiteLayout variant="admin" {...site.admin} />}>
          <Route
            path={adminPath}
            element={
              <Suspense fallback={null}>
                <AdminPage />
              </Suspense>
            }
          />
          <Route
            path="/admin"
            element={
              <Suspense fallback={null}>
                <AdminPage />
              </Suspense>
            }
          />
        </Route>

        {serviceKeys.map((key) => (
          <Route
            key={key}
            element={
              <SiteLayout
                variant="service"
                title={services[key].title}
                description={services[key].description}
                canonical={services[key].canonical}
                serviceName={services[key].name}
              />
            }
          >
            <Route
              path={services[key].path}
              element={<ServicePage serviceKey={key} />}
            />
          </Route>
        ))}

        <Route
          path="*"
          element={
            <main className="wrap not-found-page">
              <h1>Página não encontrada</h1>
              <p className="ds-copy">
                O endereço informado não existe ou foi atualizado.
              </p>
              <a className="btn btn-primary" href={homePath}>
                Voltar ao início
              </a>
            </main>
          }
        />
      </Routes>
      <RouteMotion />
    </>
  );
}
