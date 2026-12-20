# private-lab-about-me

Engineering portal of **Igor Savin**, Tech Lead in fintech and CTO at CourtCount.
Live at [isavin.dev](https://isavin.dev).

## Stack

- [React 18](https://react.dev/)
- [Vite 5](https://vite.dev/)
- [React Router 6](https://reactrouter.com/) (client-side routing)
- TypeScript

## Pages

| Route         | Page                 | Legacy URL      |
| ------------- | -------------------- | --------------- |
| `/`           | Home                 | `index.html`    |
| `/projects`   | Projects         | `projects.html` |
| `/utils`      | Utils                | `utils.html`    |
| `/utils/cron` | Cron Expression Tool | -               |
| `/utils/jwt`  | JWT Decoder          | -               |
| `/utils/snowflake` | Snowflake ID Decoder | -          |
| `/utils/kafka-topic-calculator` | Kafka Topic Calculator | - |
| `/lab`        | Lab                  | -               |
| `/lab/ai-agents` | From chat to autonomous agents | - |
| `/lab/kafka-streams` | Kafka Streams Window & Grace | - |

`/lab/ai-agents` is a bilingual technical article tracing the path from a single
chat turn to context assembly, RAG, tool calling, MCP, agent harnesses,
orchestration and autonomous services. Eight responsive architectural and
sequence SVG diagrams accompany the chapters, with optional scroll emphasis and
no scenario controls. Each chapter has a stable anchor such as `#harness`. The
article and its references live in `src/lab/ai-agents/` and load on demand.

`/utils/cron` is a self-contained cron helper: it explains an expression in
plain English, breaks it down field by field, lists the next runs in the
visitor's time zone, and lets you build a string from per-field inputs or
presets. The current expression lives in the `?expr=` query parameter, so a
link can be shared. Parsing, describing and scheduling live in
`src/tools/cron/cron.ts` with no runtime dependencies.

`/utils/jwt` decodes a JSON Web Token (header, payload, registered claims
with local dates and expiry state) and verifies HS256/384/512 signatures via
the Web Crypto API. The token is deliberately kept out of the URL, since it is
a credential. Decoding and verification live in `src/lib/jwt.ts`. (Legacy standalone app at
`jwt-decoder.isavin.dev` remains active pending separate subdomain cutover.)

`/utils/snowflake` splits a Snowflake ID (as produced by
`diva-lib-snowflake-id-generator`) into timestamp, node id and counter, shows
the ID in binary coloured by part, and lets you adjust the node/counter bit
widths. The ID lives in `?id=`; the bit layout and the last five saved IDs are
kept in `localStorage`. Decoding lives in `src/lib/snowflake.ts`. (Legacy standalone app at
`snowflake-decoder.isavin.dev` remains active pending separate subdomain cutover.)

`/utils/kafka-topic-calculator` estimates Kafka topic partition counts,
fixed-topic throughput, lag recovery time, and delete-retention storage in the
browser with explicit assumptions and bottleneck reasons. Scenarios can be
shared via versioned query parameters or copied as a Markdown report. Logic and
UI live in `src/tools/kafka-topic-calculator/`.

Tool pages share `src/shared/ui/ToolWorkspace.tsx` for layout, copy controls,
and empty and error states. Use its CSS Module and semantic tokens for new tools.

Every page has a theme switch in the footer: system / light / dark.
The default follows the OS; an explicit choice is kept in `localStorage`
(`theme`). An inline script in `index.html` applies the theme before first
paint, and `src/hooks/useTheme.ts` keeps it in sync afterwards. Portal styles use semantic tokens in
`src/shared/styles/tokens.css`.

Next to it is a language switch: English / Russian. The default follows the
browser (the first of `navigator.languages` that is `en` or `ru`, else English);
an explicit choice is kept in `localStorage` (`lang`). UI strings live in
`src/i18n/en.ts` and `src/i18n/ru.ts` (same shape, enforced by the `Messages`
type); components read them with `useLang()`. Established tech terms (JWT, cron,
Snowflake ID, payload, claims…) and role titles stay in
English in both languages. Cron descriptions in Russian live in
`src/tools/cron/cron-ru.ts`; the libs return error codes rather than English text, so
each language words them itself.

The old `*.html` URLs redirect to their clean equivalents, so existing links
keep working.

## Develop

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build into dist/
npm run preview  # preview the production build
npm run lint     # check types and reject en/em dashes in project text
npm test         # run Vitest (Node 22 in CI)
npm run check:layout # verify layout alignment in Chromium against dist/ (after npm run build)
```

Before running `npm run check:layout` locally for the first time, install Chromium with `./node_modules/.bin/playwright install --only-shell chromium`. Add every new route to `ROUTES` in `scripts/check-layout.mjs` so layout checks cover it.

## Project structure

```
public/            # static assets copied as-is (avatar, favicon, CNAME, 404.html)
src/
  app/layout/      # shared header, footer and route layout
  shared/          # Swiss Studio styles and UI
  i18n/            # useLang (en / ru), UI strings per language
  hooks/           # usePageMeta,
                   # useTheme (system / light / dark)
  tools/           # paths.ts and registry.ts drive static HTML routes, catalog and lazy routes;
                   # each tool owns its UI and messages
  lib/             # jwt.ts (JWT decode & HMAC verify),
                   # snowflake.ts (Snowflake ID decode)
  pages/           # Home, Projects, Utils
  icons.tsx        # inline SVG icons
  index.css        # global reset and base styles
  App.tsx          # routes
  main.tsx         # entry point
```

To add a tool:

1. Put its default page export under `src/tools/<slug>/` (keep page-specific messages inside the module).
2. Add `<slug>` to `TOOL_IDS` in `src/tools/paths.ts` so `vite.config.ts` emits its static HTML route, and add `/utils/<slug>` to the `known` route list in `index.html` and `public/404.html`.
3. Add short `data.<slug>` entries to both catalogs in `src/i18n/en.ts` and `src/i18n/ru.ts`.
4. Register its dynamic import in `src/tools/registry.ts`.

## Deployment

Timeweb Cloud Apps serves `isavin.dev` from the existing frontend app
`App. About me` (ID `209427`). A GitHub push webhook triggers automatic
deployment from `master`, independently of GitHub Pages and `ci.yml`.
`[skip ci]` does not suppress the Timeweb webhook. Run checks before pushing.

- Source: repository root (leave `build_entry_path` unset). The builder must
  find `package.json` here. Do not select `dist` as the source directory.
- Build: `npm run build`. Publish directory (`index_dir`): `/dist`.
- **`spa_fallback=false` is required.** `vite.config.ts` generates static HTML
  files for every clean route (`<route>/index.html`) and legacy `.html` entry
  from `src/tools/paths.ts`. Bare directory routes return HTTP 308 to the
  trailing-slash path and then HTTP 200, and `index.html` normalizes the
  browser URL to the canonical clean path. Missing assets such as
  `/assets/missing.js` return HTTP 404 instead of the app shell with HTTP 200.
- Legacy subdomains (`jwt-decoder.isavin.dev`, `snowflake-decoder.isavin.dev`)
  still return HTTP 200 on their original Timeweb apps; subdomain cutover is
  tracked separately (see `docs/foundation-plan.md`, section 6.2).

Verify the latest **deployment** in Timeweb succeeded for the pushed SHA.
An `active` app can still serve the last successful release after a failed
build. Compare the built JS assets in the public HTML with `dist/index.html`,
check that missing `/assets/missing.js` returns 404, and reload nested routes
and legacy `.html` entries. A successful Pages workflow is not a production check.
