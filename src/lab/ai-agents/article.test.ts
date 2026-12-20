import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { KNOWN_ROUTE_PATHS, STATIC_HTML_OUTPUTS } from '../../tools/paths';
import { labEntries } from '../registry';
import { articles, chapterIds, type ChapterId } from './article';
import { Diagram } from './Diagram';
import { overview } from './overview';
import { sources } from './sources';

const path = '/lab/ai-agents';

const expectedOrder: readonly ChapterId[] = [
  'prompt', 'context', 'rag', 'tools', 'mcp', 'harness', 'orchestration', 'service',
];

const expectedTitles = {
  ru: 'От чата до автономных агентов',
  en: 'From chat to autonomous agents',
} as const;

const chapterProseTerms: Record<ChapterId, readonly RegExp[]> = {
  prompt: [/\bSQL\b/, /\bDISTINCT\b/, /\bPostgreSQL\b/],
  context: [/\bIDE\b/, /\bcomponent\b/, /\bsummary\b/, /\bworkflow\b/i],
  rag: [/RetryPolicy\.maxAttempts/, /\bRAG\b/, /\bsearch_docs\b/],
  tools: [/\bfree_slots\b/, /\btool_use\b/, /\btool_result\b/],
  mcp: [/\bMCP\b/, /tools\/list/, /tools\/call/, /JSON-RPC/],
  harness: [/harness/i, /Claude Code/, /SKILL\.md/],
  orchestration: [/\bPython\b/, /\bJava\b/, /\bpytest\b/],
  service: [/\brelease\b/i, /\bpublished\b/i, /\bneeds_review\b/, /\bPR\b|pull request/i],
};

const diagramConcepts: Record<ChapterId, readonly RegExp[]> = {
  prompt: [/\bDISTINCT\b/],
  context: [/\bcomponent\b/i],
  rag: [/retrieval|поиск/i],
  tools: [/\btool_use\b/, /\btool_result\b/],
  mcp: [/tools\/list/, /tools\/call/],
  harness: [/permissions|права/i],
  orchestration: [/\bPython\b/, /\bJava\b/],
  service: [/\bpublished\b/i, /\bPRs?\b/],
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const stripTags = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const plainText = (node: ReactNode) => stripTags(renderToStaticMarkup(createElement('div', null, node)));

const hasReferencedContent = (html: string, idList: string | undefined) => {
  if (!idList) return false;
  const ids = idList.trim().split(/\s+/).filter(Boolean);
  if (ids.length === 0) return false;
  return ids.every(refId => {
    const escaped = escapeRegExp(refId);
    const exists = new RegExp(`\\bid="${escaped}"`).test(html);
    const empty = new RegExp(`\\bid="${escaped}"[^>]*>\\s*<\\/`).test(html);
    return exists && !empty;
  });
};

test('the AI article has a direct static URL and an independently loaded Lab page', async () => {
  expect(KNOWN_ROUTE_PATHS).toContain(path);
  expect(STATIC_HTML_OUTPUTS).toContain('lab/ai-agents/index.html');
  const entry = labEntries.find(({ href }) => href === path);
  expect((await entry?.load())?.default).toBeTypeOf('function');
});

test('RU and EN cite the same reference keyset in every chapter', () => {
  for (const id of expectedOrder) {
    expect(new Set(articles.ru.chapters[id].refs)).toEqual(new Set(articles.en.chapters[id].refs));
  }
});

test.each(expectedOrder)('%s diagram localizes markup between RU and EN', id => {
  const ruHtml = renderToStaticMarkup(createElement(Diagram, { lang: 'ru', id }));
  const enHtml = renderToStaticMarkup(createElement(Diagram, { lang: 'en', id }));
  expect(ruHtml).not.toBe('');
  expect(enHtml).not.toBe('');
  expect(ruHtml).not.toBe(enHtml);
});

for (const lang of ['ru', 'en'] as const) {
  const { chapters, conclusion } = articles[lang];

  test(`${lang}: overview exposes the article title and non-empty metadata without #184`, () => {
    const meta = overview[lang];
    expect(meta.title).toBe(expectedTitles[lang]);
    for (const field of [meta.title, meta.lead, meta.summary, meta.kind, meta.action]) {
      expect(field.trim()).not.toBe('');
      expect(field).not.toContain('#184');
    }
  });

  test(`${lang}: the article has eight ordered chapters, full reference coverage and readable prose`, () => {
    expect(chapterIds).toEqual(expectedOrder);
    expect(Object.keys(chapters)).toEqual(expectedOrder);
    expect(Object.keys(chapters)).toEqual(chapterIds);

    const cited = new Set<number>();
    for (const id of expectedOrder) {
      const chapter = chapters[id];
      expect(chapter.title.trim()).not.toBe('');
      expect(chapter.short.trim()).not.toBe('');
      expect(chapter.short).not.toContain('#184');
      expect(plainText(chapter.intro)).not.toBe('');
      expect(renderToStaticMarkup(createElement('div', null, chapter.body))).toContain('<p>');

      const prose = plainText(createElement('div', null, chapter.title, ' ', chapter.intro, ' ', chapter.body));
      expect(prose.length).toBeGreaterThan(200);
      expect(prose).not.toContain('#184');
      for (const term of chapterProseTerms[id]) {
        expect(prose).toMatch(term);
      }

      expect(chapter.refs.length).toBeGreaterThan(0);
      expect(new Set(chapter.refs).size).toBe(chapter.refs.length);
      for (const index of chapter.refs) {
        cited.add(index);
        expect(sources[index]?.[0]?.trim()).toBeTruthy();
        expect(sources[index]?.[1]).toMatch(/^https:\/\//);
      }
    }
    expect(cited).toEqual(new Set(Object.keys(sources).map(Number)));

    const conclusionHtml = renderToStaticMarkup(createElement('div', null, conclusion));
    expect(conclusionHtml).toContain('<p>');
    expect(stripTags(conclusionHtml).length).toBeGreaterThan(80);
    expect(conclusionHtml).not.toContain('#184');
  });

  test.each(expectedOrder)(`${lang}: %s diagram renders static accessible markup with key concepts`, id => {
    const html = renderToStaticMarkup(createElement(Diagram, { lang, id }));
    expect(html).toContain('<figure');
    expect(html).toContain('</figure>');
    expect(html).not.toContain('#184');

    const captionMatch = html.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/);
    expect(captionMatch).not.toBeNull();
    expect(stripTags(captionMatch?.[1] ?? '')).not.toBe('');

    const imgTag = html.match(/<[^>]*\brole="img"[^>]*>/)?.[0];
    expect(imgTag).toBeDefined();

    const ariaLabel = imgTag?.match(/\baria-label="([^"]+)"/)?.[1]?.trim();
    const ariaLabelledBy = imgTag?.match(/\baria-labelledby="([^"]+)"/)?.[1];
    const svgTitle = imgTag?.startsWith('<svg')
      ? stripTags(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? '')
      : '';
    const hasAccessibleName =
      Boolean(ariaLabel) || hasReferencedContent(html, ariaLabelledBy) || Boolean(svgTitle);
    expect(hasAccessibleName).toBe(true);

    const ariaDescribedBy = imgTag?.match(/\baria-describedby="([^"]+)"/)?.[1];
    const descMatch = html.match(/<desc\b[^>]*>([\s\S]*?)<\/desc>/);
    const hasAccessibleDescription =
      hasReferencedContent(html, ariaDescribedBy) || Boolean(stripTags(descMatch?.[1] ?? ''));
    expect(hasAccessibleDescription).toBe(true);

    expect(html).not.toMatch(/<(?:button|input|select|textarea)\b/i);
    expect(html).not.toMatch(/\brole="(?:switch|button|tab|tablist|slider|checkbox|radio)"/);
    expect(html).not.toMatch(/\baria-(?:checked|pressed|live)=/);
    expect(html).not.toMatch(/симуляц|simulat/i);

    const visibleDiagramText = stripTags(
      html
        .replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/g, ' ')
        .replace(/<title\b[^>]*>[\s\S]*?<\/title>/g, ' ')
        .replace(/<desc\b[^>]*>[\s\S]*?<\/desc>/g, ' '),
    );
    for (const concept of diagramConcepts[id]) {
      expect(visibleDiagramText).toMatch(concept);
    }
  });
}
