
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resetsMediaPlugin } from './scripts/resetsMediaPlugin.mjs';
import { organizationStructuredData } from './src/config/structuredData.ts';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      'baltimore-everyday-preparation-composite.trycloudflare.com',
    ],
  },
  plugins: [
    react(),
    tailwindcss(),
    resetsMediaPlugin(),
    {
      name: 'resets-structured-data',
      transformIndexHtml() {
        return [
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify(organizationStructuredData).replace(/</g, '\\u003c'),
            injectTo: 'head',
          },
        ];
      },
    },
  ],
});
