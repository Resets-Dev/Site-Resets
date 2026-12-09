import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const VIRTUAL_MEDIA_ID = 'virtual:resets-media';
const RESOLVED_VIRTUAL_MEDIA_ID = '\0' + VIRTUAL_MEDIA_ID;

function scanPublicMedia(rootDir) {
  const imagesRoot = join(rootDir, 'public', 'assets', 'images');
  if (!existsSync(imagesRoot)) return [];
  const found = [];

  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (/\.(webp|avif|png|jpe?g)$/i.test(entry.name)) {
        const rel = relative(join(rootDir, 'public'), fullPath).replace(
          /\\/g,
          '/',
        );
        found.push('/' + rel);
      }
    }
  }

  walk(imagesRoot);
  return found.sort();
}

export function resetsMediaPlugin() {
  let rootDir = process.cwd();
  return {
    name: 'resets-media-manifest',
    configResolved(config) {
      rootDir = config.root;
    },
    configureServer(server) {
      const imagesRoot = join(rootDir, 'public', 'assets', 'images');
      const modelsRoot = join(rootDir, 'public', 'models');
      server.watcher.add([imagesRoot, modelsRoot]);
      const invalidate = (filePath) => {
        const normalized = filePath.replace(/\\/g, '/');
        if (
          !normalized.includes('/public/assets/images/') &&
          !normalized.includes('/public/models/')
        ) {
          return;
        }
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MEDIA_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
    resolveId(id) {
      if (id === VIRTUAL_MEDIA_ID) return RESOLVED_VIRTUAL_MEDIA_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_MEDIA_ID) return null;
      const files = scanPublicMedia(rootDir);
      const hasCustomLogoModel = existsSync(
        join(rootDir, 'public', 'models', 'logo.glb'),
      );
      return `export const availableMedia = new Set(${JSON.stringify(files)});\nexport const hasCustomLogoModel = ${JSON.stringify(hasCustomLogoModel)};`;
    },
  };
}
