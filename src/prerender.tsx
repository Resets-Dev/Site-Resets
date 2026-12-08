import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';
import { services, serviceKeys } from './config/services';
import { adminPath, homePath, privacyPath, quotePath } from './config/site';

export const paths = [
  homePath,
  quotePath,
  privacyPath,
  adminPath,
  ...serviceKeys.map((key) => services[key].path),
];

export function render(path: string) {
  return renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  );
}
