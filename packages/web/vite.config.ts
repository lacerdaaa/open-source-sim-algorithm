import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const CDN = 'https://cdn.jsdelivr.net/npm';
const VERSIONS = { react: '19.3.1', pixi: '8.23.0' };

/** Third-party modules loaded from the CDN in the artifact build. */
const IMPORTS: Record<string, string> = {
  react: `${CDN}/react@${VERSIONS.react}/+esm`,
  'react/jsx-runtime': `${CDN}/react@${VERSIONS.react}/jsx-runtime/+esm`,
  'react-dom': `${CDN}/react-dom@${VERSIONS.react}/+esm`,
  'react-dom/client': `${CDN}/react-dom@${VERSIONS.react}/client/+esm`,
  'pixi.js': `${CDN}/pixi.js@${VERSIONS.pixi}/+esm`,
};

const importMap = (): Plugin => ({
  name: 'cdn-import-map',
  transformIndexHtml: (html) =>
    html.replace('<head>', `<head>\n    <script type="importmap">${JSON.stringify({ imports: IMPORTS })}</script>`),
});

// Modes:
// - default: regular multi-file build
// - single:   everything inlined into one index.html
// - artifact: one index.html with only our code (unminified); libraries come from the CDN
export default defineConfig(({ mode }) => {
  if (mode === 'single') {
    return { plugins: [react(), viteSingleFile()], build: { outDir: 'dist-single' } };
  }
  if (mode === 'artifact') {
    return {
      plugins: [react(), viteSingleFile(), importMap()],
      build: {
        outDir: 'dist-artifact',
        minify: false,
        rollupOptions: { external: Object.keys(IMPORTS) },
      },
    };
  }
  // Relative base so the build works under any sub-path, like GitHub Pages' /<repo>/.
  return { plugins: [react()], base: './' };
});
