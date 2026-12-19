/**
 * Pure route and static-HTML path metadata shared by the tool registry and the
 * Vite build config. Keep this module free of React/TSX imports so `vite.config.ts`
 * can import it without pulling UI modules into the config bundle.
 */

export const TOOL_IDS = ['jwt', 'cron', 'snowflake', 'kafka-topic-calculator'] as const;

export type ToolId = (typeof TOOL_IDS)[number];

export function toolPath(id: ToolId): `/utils/${ToolId}` {
  return `/utils/${id}`;
}

export const TOOL_PATHS = TOOL_IDS.map(toolPath);

export const LAB_IDS = ['ai-agents', 'kafka-streams'] as const;

export type LabId = (typeof LAB_IDS)[number];

export function labPath(id: LabId): `/lab/${LabId}` {
  return `/lab/${id}`;
}

export const LAB_PATHS = LAB_IDS.map(labPath);

/** Canonical clean app routes (excluding root `/`). */
export const STATIC_ROUTE_PATHS = ['/projects', '/utils', ...TOOL_PATHS, '/lab', ...LAB_PATHS] as const;

/** All canonical clean routes recognized by the app and Pages recovery. */
export const KNOWN_ROUTE_PATHS = ['/', ...STATIC_ROUTE_PATHS] as const;

/** Legacy `.html` entry points emitted alongside clean directory routes. */
export const LEGACY_HTML_PATHS = ['/projects.html', '/utils.html'] as const;

/**
 * Relative HTML files emitted from transformed `index.html` at `vite build`
 * so static hosting with SPA fallback disabled serves HTTP 200 for app routes
 * and real HTTP 404 for missing assets.
 */
export const STATIC_HTML_OUTPUTS = [
  ...STATIC_ROUTE_PATHS.map((routePath) => `${routePath.slice(1)}/index.html`),
  ...LEGACY_HTML_PATHS.map((htmlPath) => htmlPath.slice(1)),
] as const;
