import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resetsMediaPlugin } from './scripts/resetsMediaPlugin.mjs';

export default defineConfig({
  plugins: [react(), tailwindcss(), resetsMediaPlugin()],
});
