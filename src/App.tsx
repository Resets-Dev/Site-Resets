import { RouteMotion } from './components/RouteMotion';
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { services, serviceKeys } from './config/services';
import { homePath, quotePath, site } from './config/site';
import { SiteLayout } from './layouts/SiteLayout';
import { HomePage } from './pages/HomePage';
import { QuotePage } from './pages/QuotePage';
import { ServicePage } from './pages/ServicePage';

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
        </Route>
        {serviceKeys.map((key) => (
          <Route
            key={key}
            element={<SiteLayout variant="service" {...services[key]} />}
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
            <main className="wrap">
              <h1>Página não encontrada</h1>
              <a href={homePath}>Voltar ao início</a>
            </main>
          }
        />
      </Routes>
      <RouteMotion />
    </>
  );
}
