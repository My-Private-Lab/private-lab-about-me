import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { overview } from './src/lab/ai-agents/overview';
import { labPath, STATIC_HTML_OUTPUTS } from './src/tools/paths';

const articlePath = labPath('ai-agents');

// Link unfurlers read the initial HTML without running the language provider.
function articleHtml(html: string): string {
  const url = `https://isavin.dev${articlePath}`;
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const title = escape(`${overview.ru.title} | Игорь Савин`);
  const description = escape(overview.ru.lead);
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/(rel="canonical" href="|property="og:url" content=")[^"]*/g, (_, prefix) => prefix + url)
    .replace('property="og:type" content="website"', 'property="og:type" content="article"')
    .replace(/((?:name|property)="(?:og:|twitter:)?(title|description)"\s+content=")[^"]*/g,
      (_, prefix, key) => prefix + (key === 'title' ? title : description));
}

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
            source: fileName === `${articlePath.slice(1)}/index.html`
              ? articleHtml(typeof entry.source === 'string' ? entry.source : new TextDecoder().decode(entry.source))
              : entry.source,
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
