import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { KNOWN_ROUTE_PATHS, STATIC_HTML_OUTPUTS } from '../../tools/paths';
import { labEntries } from '../registry';
import { articles, chapterIds } from './article';
import { Experiment } from './Experiment';
import { simulate } from './experiments';
import { sources } from './sources';

const path = '/lab/ai-agents';

test('the AI article has a direct static URL and an independently loaded Lab page', async () => {
  expect(KNOWN_ROUTE_PATHS).toContain(path);
  expect(STATIC_HTML_OUTPUTS).toContain('lab/ai-agents/index.html');
  const entry = labEntries.find(({ href }) => href === path);
  expect((await entry?.load())?.default).toBeTypeOf('function');
});

for (const lang of ['ru', 'en'] as const) {
  const { chapters } = articles[lang];
  test(`${lang}: the investigation has eight ordered, readable chapters with verified references`, () => {
    expect(Object.keys(chapters)).toEqual([
      'prompt', 'context', 'tools', 'rag', 'mcp', 'harness', 'orchestration', 'service',
    ]);
    expect(Object.keys(chapters)).toEqual(chapterIds);
    const cited = new Set<number>();
    for (const chapter of Object.values(chapters)) {
      expect(chapter.title.trim()).not.toBe('');
      expect(chapter.short.trim()).not.toBe('');
      expect(renderToStaticMarkup(createElement('div', null, chapter.body))).toContain('<p>');
      expect(chapter.refs.length).toBeGreaterThan(0);
      for (const index of chapter.refs) {
        cited.add(index);
        expect(sources[index]?.[1]).toMatch(/^https:\/\//);
      }
    }
    expect(cited).toEqual(new Set(Object.keys(sources).map(Number)));
  });

  test.each(chapterIds)(`${lang}: %s shows a local experiment and an accessible outcome`, id => {
    const html = renderToStaticMarkup(createElement(Experiment, { lang, id }));
    expect(html).toContain('<figure');
    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain(lang === 'ru' ? 'Симуляция' : 'Simulation');
  });

  test(`${lang}: changing a prompt changes the exchange, not the chat or its access`, () => {
    const plain = simulate('prompt', lang, false);
    const grounded = simulate('prompt', lang, true);
    expect(grounded.flow[0]).toEqual(plain.flow[0]);
    expect(grounded.flow[1]).not.toEqual(plain.flow[1]);
    expect(grounded.flow[3]).toHaveProperty('blocked');
    expect(grounded.flow[3]).toEqual(plain.flow[3]);
  });

  test(`${lang}: an unavailable source cannot be used as evidence`, () => {
    const output = (id: typeof chapterIds[number], on: boolean) =>
      renderToStaticMarkup(createElement('span', null, simulate(id, lang, on).result));
    for (const [id, evidence] of [
      ['context', 'ECONNREFUSED'], ['tools', '--profile integration'], ['rag', 'integration'],
      ['harness', 'checkout'], ['orchestration', 'target=sandbox'],
    ] as const) {
      expect(output(id, true)).toContain(evidence);
      expect(output(id, false)).not.toContain(evidence);
    }
    for (const on of [true, false]) {
      expect(output('mcp', on)).toContain('--profile integration');
      expect(output('service', on)).toContain('shop:184:1:report');
      expect(output('service', on)).toContain(lang === 'ru' ? '1 отчёт' : '1 report');
    }
    expect(output('service', true)).toContain(lang === 'ru' ? '2 доставки' : '2 deliveries');
  });
}
