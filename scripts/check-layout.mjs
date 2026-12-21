import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { preview } from 'vite';

const EPS = 0.5;
const ROUTES = [
  '/lab', '/lab/kafka-streams', '/', '/projects',
  '/utils', '/utils/jwt', '/utils/cron', '/utils/snowflake', '/utils/kafka-topic-calculator',
];
const { defaultBrowserType: _, ...iphone13 } = devices['iPhone 13'];
const VIEWPORTS = [
  { name: '1280x800', labFlow: true, options: { viewport: { width: 1280, height: 800 } } },
  { name: '1224x800', labFlow: true, options: { viewport: { width: 1224, height: 800 } } },
  { name: 'iphone13-390x844', labFlow: false, options: { ...iphone13, viewport: { width: 390, height: 844 } } },
];

const failures = [];
const round = (n) => Math.round(n * 100) / 100;

function expectEq(label, actual, expected, detail) {
  if (Math.abs(actual - expected) <= EPS) return;
  const d = round(actual - expected);
  failures.push(`[${label}] ${detail}: ${actual}px vs ${expected}px (${d >= 0 ? '+' : ''}${d}px)`);
}

async function waitReady(page, path, extraSelector) {
  await page.waitForURL((url) => url.pathname === path);
  await page.locator('main h1').waitFor({ state: 'visible' });
  if (extraSelector) await page.locator(extraSelector).first().waitFor({ state: 'visible' });
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
}

async function measure(page) {
  return page.evaluate(() => {
    const r = (n) => Math.round(n * 100) / 100;
    const edges = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const box = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const left = box.left + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.paddingLeft) || 0);
      const right = box.right - (parseFloat(cs.borderRightWidth) || 0) - (parseFloat(cs.paddingRight) || 0);
      return { left: r(left), right: r(right), width: r(right - left) };
    };
    const h1 = document.querySelector('main h1')?.getBoundingClientRect();
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      header: edges('header.portal .portal-container'),
      main: edges('main .portal-container'),
      footer: edges('footer.portal .portal-container'),
      h1: h1 ? { x: r(h1.left), y: r(h1.top) } : null,
    };
  });
}

function assertLayout(label, m, ref, checkH1) {
  if (m.overflow > 0) failures.push(`[${label}] horizontal overflow: +${m.overflow}px`);
  for (const k of ['header', 'main', 'footer']) if (!m[k]) failures.push(`[${label}] missing ${k} .portal-container`);
  for (const k of ['main', 'footer']) {
    if (!m.header || !m[k]) continue;
    for (const e of ['left', 'right']) expectEq(label, m[k][e], m.header[e], `${k}.${e} vs header.${e}`);
  }
  if (checkH1 && !m.h1) failures.push(`[${label}] missing main h1`);
  if (checkH1 && m.h1 && m.main) expectEq(label, m.h1.x, m.main.left, 'h1.x vs main.left');
  if (!ref) return;
  for (const k of ['header', 'main', 'footer']) {
    if (!m[k] || !ref[k]) continue;
    for (const e of ['left', 'right', 'width']) expectEq(label, m[k][e], ref[k][e], `${k}.${e} vs /lab`);
  }
  if (checkH1 && m.h1 && ref.h1) {
    expectEq(label, m.h1.x, ref.h1.x, 'h1.x vs /lab');
    expectEq(label, m.h1.y, ref.h1.y, 'h1.y vs /lab');
  }
}

async function checkFieldHelp(page, mobile) {
  const trigger = page.locator('label[for="kafka-write-rate"] + button[aria-haspopup="dialog"]');
  assert.equal(await trigger.count(), 1, 'Write capacity must have its own help button');
  const dialog = page.locator('main dialog[open]');
  const input = page.locator('#kafka-write-rate');
  const value = await input.inputValue();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await dialog.waitFor();
  assert.equal(await dialog.evaluate(el => el.matches(':modal')), mobile);
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  assert.match(await dialog.innerText(), /acks/);
  assert(await dialog.evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
  }));
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert(await trigger.evaluate(el => el === document.activeElement));
  await trigger.click();
  await dialog.waitFor();
  if (mobile) await page.touchscreen.tap(10, 10);
  else await trigger.click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await input.inputValue(), value);
  const text = (await page.locator('main').innerText()).replace(/[\s,]/g, '');
  assert.match(text, /Averageperpartitionatpeak1200|Напартициювпике\(всреднем\)1200/);
  assert.match(text, /Averageperpartitionwithreserve1500|Напартициюсзапасом\(всреднем\)1500/);
}

let server, browser;
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
  const baseUrl = server.resolvedUrls?.local?.[0]?.replace(/\/$/, '');
  if (!baseUrl) throw new Error('Vite preview did not expose resolvedUrls.local[0]');
  browser = await chromium.launch({
    ignoreDefaultArgs: ['--hide-scrollbars'],
    args: ['--disable-features=OverlayScrollbar,FluentOverlayScrollbar'],
  });
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext(vp.options);
    try {
      const page = await context.newPage();
      let ref = null;
      if (vp.labFlow) {
        await page.goto(`${baseUrl}/lab`);
        await waitReady(page, '/lab', 'main a[href="/lab/kafka-streams"]');
        ref = await measure(page);
        assertLayout(`${vp.name} flow /lab`, ref, null, true);
        await page.locator('main a[href="/lab/kafka-streams"]').first().click();
        await waitReady(page, '/lab/kafka-streams', 'main h1 a[href="/lab"]');
        assertLayout(`${vp.name} flow /lab -> /lab/kafka-streams`, await measure(page), ref, true);
        await page.locator('main h1 a[href="/lab"]').first().click();
        await waitReady(page, '/lab', 'main a[href="/lab/kafka-streams"]');
        assertLayout(`${vp.name} flow back -> /lab`, await measure(page), ref, true);
      }
      for (const route of ROUTES) {
        await page.goto(`${baseUrl}${route}`);
        await waitReady(page, route);
        const m = await measure(page);
        if (!ref) ref = m;
        assertLayout(`${vp.name} ${route}`, m, ref === m ? null : ref, route !== '/');
        if (route === '/utils/kafka-topic-calculator') await checkFieldHelp(page, Boolean(vp.options.isMobile));
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser?.close().catch(() => {});
  server?.httpServer?.closeAllConnections?.();
  if (typeof server?.close === 'function') await server.close();
  else if (server?.httpServer) await new Promise((r) => server.httpServer.close(r));
}
if (failures.length) {
  console.error(`Layout check failed (${failures.length}):\n` + failures.map((f) => `  - ${f}`).join('\n'));
  process.exitCode = 1;
} else console.log(`Layout check passed: lab flow + ${ROUTES.length} routes across ${VIEWPORTS.length} viewports.`);
