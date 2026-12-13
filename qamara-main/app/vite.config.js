import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { providedReportPlugin } from './tools/provided-report-plugin.js';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // Le PDF privé de référence n'est accessible que pendant le développement
    // ou dans le build explicite de tests, jamais dans le build production.
    ...(mode === 'fixtures'
      ? [providedReportPlugin(fileURLToPath(new URL('../previews/desktop/downloads/QAMARA_BEACHE_Rapport_Engins_Complets.pdf', import.meta.url)))]
      : []),
  ],
  // Les fichiers construits fonctionnent aussi sous un sous-dossier d'hébergement.
  base: './',
  build: {
    outDir: mode === 'fixtures' ? 'dist-fixtures' : 'dist',
    ...(mode === 'fixtures' ? { rollupOptions: { input: {
      app: fileURLToPath(new URL('index.html', import.meta.url)),
      checks: fileURLToPath(new URL('tests/ui-harness.html', import.meta.url)),
    } } } : {}),
  },
  server: {
    // Les styles de référence restent centralisés dans qamara-main, hors de app/.
    fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] },
  },
}));
