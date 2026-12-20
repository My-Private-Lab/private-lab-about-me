import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { preview } from 'vite';

const EPS = 0.5;
const ROUTES = [
  '/lab', '/lab/ai-agents', '/lab/kafka-streams', '/', '/projects',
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

async function checkAgentArticle(page) {
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://isavin.dev/lab/ai-agents');
  assert.equal(await page.locator('meta[property="og:type"]').getAttribute('content'), 'article');
  const paragraphs = page.locator('article section p + p');
  assert(await paragraphs.evaluateAll(nodes => nodes.length > 0 && nodes.every(p => parseFloat(getComputedStyle(p).marginTop) > 0)),
    'Article paragraphs must remain separated despite the portal reset');
  const expectedChapters = ['prompt', 'context', 'rag', 'tools', 'mcp', 'harness', 'orchestration', 'service'];
  const sections = page.locator('article section[id]');
  assert.deepEqual(await sections.evaluateAll(els => els.map(el => el.id)), expectedChapters,
    'Eight chapter sections must appear in the planned order');
  assert.equal(await page.locator('article [role="switch"], article [aria-live]').count(), 0,
    'Article must not contain scenario switches or live simulation regions');
  assert.equal((await measure(page)).overflow, 0);

  for (let i = 0; i < expectedChapters.length; i++) {
    const id = expectedChapters[i];
    const section = sections.nth(i);
    const figure = section.locator('figure');
    assert.equal(await figure.count(), 1, `Chapter ${id} must have one figure`);
    assert(await figure.isVisible(), `Chapter ${id} figure must be visible`);

    const caption = figure.locator('figcaption');
    assert.equal(await caption.count(), 1, `Chapter ${id} figure must have one figcaption`);
    assert(await caption.isVisible(), `Chapter ${id} figcaption must be visible`);
    assert((await caption.innerText()).trim().length > 0, `Chapter ${id} figcaption must not be empty`);

    const graphic = figure.getByRole('img');
    assert.equal(await graphic.count(), 1, `Chapter ${id} figure must have one role="img"`);
    assert(await graphic.isVisible(), `Chapter ${id} diagram must be visible`);
    assert.equal(await figure.getByRole('img', { name: /\S/ }).count(), 1,
      `Chapter ${id} role="img" must have an accessible name`);

    assert.equal(
      await figure.locator('button, input, select, textarea, [role="switch"], [role="button"], [role="tab"], [role="slider"], [aria-checked], [aria-live]').count(),
      0,
      `Chapter ${id} diagram must not contain scenario controls`,
    );

    const boundsIssues = await figure.evaluate(fig => {
      const sec = fig.closest('section');
      const figRect = fig.getBoundingClientRect();
      const secRect = sec ? sec.getBoundingClientRect() : figRect;
      const img = fig.querySelector('[role="img"]');
      const imgRect = img ? img.getBoundingClientRect() : null;
      const cap = fig.querySelector('figcaption');
      const capRect = cap ? cap.getBoundingClientRect() : null;
      const tol = 2;
      const within = (inner, outer) =>
        inner.width > 0 && inner.height > 0 &&
        inner.left >= outer.left - tol && inner.right <= outer.right + tol &&
        inner.top >= outer.top - tol && inner.bottom <= outer.bottom + tol;
      const issues = [];
      const viewportWidth = document.documentElement.clientWidth;
      if (!(figRect.width > 0 && figRect.height > 0)) issues.push('figure has empty bounds');
      if (figRect.left < -tol || figRect.right > viewportWidth + tol) issues.push('figure overflows viewport');
      if (figRect.left < secRect.left - tol || figRect.right > secRect.right + tol) issues.push('figure overflows section');
      if (fig.scrollWidth > fig.clientWidth + tol) issues.push('figure has internal horizontal scroll');
      if (!imgRect || !within(imgRect, figRect)) issues.push('role="img" out of figure bounds');
      if (!capRect || !within(capRect, figRect)) issues.push('figcaption out of figure bounds');
      const svg = fig.querySelector('svg');
      if (svg) {
        const svgRect = svg.getBoundingClientRect();
        if (!within(svgRect, figRect)) issues.push('svg out of figure bounds');
        const svgTexts = Array.from(svg.querySelectorAll('text')).filter(el => {
          if (el.closest('defs, clipPath, mask, symbol, marker')) return false;
          const style = getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden' && (el.textContent ?? '').trim().length > 0;
        });
        const foLabels = Array.from(svg.querySelectorAll('foreignObject *')).filter(el => {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          return Array.from(el.childNodes).some(n => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
        });
        const labels = [...svgTexts, ...foLabels];
        if (labels.length === 0) issues.push('svg has no visible labels');
        for (const el of labels) {
          const r = el.getBoundingClientRect();
          if (!within(r, svgRect) || !within(r, figRect)) {
            issues.push(`svg label out of bounds: ${(el.textContent ?? '').trim()}`);
          }
        }
      } else if (img) {
        const labelEls = Array.from(img.querySelectorAll('*')).filter(el => {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          const hasOwnText = Array.from(el.childNodes).some(n => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
          if (!hasOwnText) return false;
          const r = el.getBoundingClientRect();
          return r.width > 2 && r.height > 2;
        });
        for (const el of labelEls) {
          const r = el.getBoundingClientRect();
          if (!within(r, imgRect) || !within(r, figRect)) {
            issues.push(`diagram label out of bounds: ${(el.textContent ?? '').trim()}`);
          }
        }
      }
      return issues;
    });
    assert.deepEqual(boundsIssues, [], `Chapter ${id} diagram bounds issues: ${boundsIssues.join('; ')}`);

    const details = section.locator('details');
    assert.equal(await details.count(), 1, `Chapter ${id} must have one native details element for sources`);
    const summary = details.locator(':scope > summary');
    assert.equal(await summary.count(), 1, `Chapter ${id} details must have a direct summary`);
    assert(await summary.isVisible(), `Chapter ${id} sources summary must be visible`);
    assert((await summary.innerText()).trim().length > 0, `Chapter ${id} sources summary must not be empty`);
    assert.equal(await details.evaluate(el => el.open), false, `Chapter ${id} sources should start collapsed`);

    await summary.focus();
    assert(await summary.evaluate(el => el === document.activeElement),
      `Chapter ${id} sources summary must be keyboard focusable`);
    await page.keyboard.press('Enter');
    assert.equal(await details.evaluate(el => el.open), true,
      `Chapter ${id} sources details must open via keyboard`);

    const links = details.locator('a[href]');
    const sourceLinks = await links.evaluateAll(els => els.map(el => ({
      href: el.getAttribute('href') ?? '',
      text: (el.textContent ?? '').trim(),
      visible: el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0,
    })));
    assert(sourceLinks.length > 0, `Chapter ${id} sources must contain links`);
    for (const link of sourceLinks) {
      assert(/^https:\/\//.test(link.href), `Chapter ${id} source link must use https: ${link.href}`);
      assert(link.text.length > 0, `Chapter ${id} source link must have text`);
      assert(link.visible, `Chapter ${id} source link must be visible when expanded`);
    }
    assert.equal((await measure(page)).overflow, 0, `Chapter ${id} expanded sources must not overflow`);

    await summary.focus();
    await page.keyboard.press('Space');
    assert.equal(await details.evaluate(el => el.open), false,
      `Chapter ${id} sources details must collapse via keyboard`);
    assert.equal(await links.first().isVisible(), false,
      `Chapter ${id} source links must hide when collapsed`);
  }
  assert.equal((await measure(page)).overflow, 0);
  await page.evaluate(() => window.scrollTo(0, 0));
  const mobileContents = page.locator('main nav details summary');
  if (await mobileContents.isVisible()) await mobileContents.click();
  await page.locator('main nav a[href$="#harness"]:visible').press('Enter');
  await page.waitForFunction(() => location.hash === '#harness' && document.activeElement?.id === 'harness'
    && document.querySelector('main nav a[aria-current]')?.hash === '#harness');
  assert(await page.locator('article #harness').evaluate(el => el.getBoundingClientRect().top < 64));
  await page.goBack();
  await page.waitForURL(url => !url.hash && url.pathname === '/lab/ai-agents');
  await page.waitForFunction(() => document.activeElement?.closest('main nav'));
  await page.keyboard.press('Tab');
  assert(await page.evaluate(() => !document.activeElement?.closest('#harness')),
    'Back followed by Tab must not return to the previously focused chapter');

  // On mobile, reopening the contents changes the browser's saved scroll position.
  if (await mobileContents.isVisible()) {
    for (const id of ['harness', 'service', 'rag']) {
      await mobileContents.click();
      await page.locator(`main nav details a[href$="#${id}"]`).click();
      await page.waitForFunction(target => document.activeElement?.id === target, id);
    }
    for (const id of ['service', 'harness']) {
      await page.goBack();
      await page.waitForFunction(target => document.activeElement?.id === target, id);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const top = await page.locator(`article #${id}`).evaluate(el => el.getBoundingClientRect().top);
      assert(top >= 0 && top < 64, `Expected ${id} in view after Back, got ${top}px`);
    }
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
        const story = page.locator('main a[href="/lab/ai-agents"]');
        assert.equal(await story.count(), 1, 'The Lab catalog must link to the AI article');
        await story.click();
        await waitReady(page, '/lab/ai-agents', 'main h1 a[href="/lab"]');
        assertLayout(`${vp.name} flow /lab -> /lab/ai-agents`, await measure(page), ref, true);
        await page.locator('main h1 a[href="/lab"]').click();
        await waitReady(page, '/lab', 'main a[href="/lab/kafka-streams"]');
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
        if (route === '/lab/ai-agents') await checkAgentArticle(page);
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
