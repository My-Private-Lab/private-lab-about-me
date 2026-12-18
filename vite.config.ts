import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { STATIC_HTML_OUTPUTS } from './src/tools/paths';

/**
 * Emit copies of the transformed `index.html` for every known clean route and
 * legacy `.html` entry so static hosts with SPA fallback disabled return HTTP
 * 200 for app routes and real HTTP 404 for missing assets.
 */
function staticRouteHtmlPlugin(): Plugin {
  return {
    name: 'static-route-html',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const entry = bundle['index.html'];
        if (!entry || entry.type !== 'asset') {
          this.error('Expected transformed index.html asset in build bundle.');
        }

        for (const fileName of STATIC_HTML_OUTPUTS) {
          this.emitFile({
            type: 'asset',
            fileName,
            source: entry.source,
          });
        }
      },
    },
  };
}

// Served from a custom domain (isavin.dev) -> root base path.
export default defineConfig({
  base: '/',
  plugins: [react(), staticRouteHtmlPlugin()],
});
