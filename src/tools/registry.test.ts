import { expect, test } from 'vitest';
import { en } from '../i18n/en';
import { ru } from '../i18n/ru';
import { KNOWN_ROUTE_PATHS, LAB_PATHS, STATIC_HTML_OUTPUTS, TOOL_PATHS } from './paths';
import { tools } from './registry';
import { resolveSnowflakeQueryId } from './snowflake/SnowflakePage';

test('tool routes are unique and preserve existing bookmarks', () => {
  const paths = tools.map(tool => tool.href);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toEqual(TOOL_PATHS);
  expect(paths).toEqual(
    expect.arrayContaining(['/utils/jwt', '/utils/cron', '/utils/snowflake', '/utils/kafka-topic-calculator']),
  );
});

test('static HTML outputs cover all clean routes and legacy HTML entry points', () => {
  expect(new Set(STATIC_HTML_OUTPUTS).size).toBe(STATIC_HTML_OUTPUTS.length);
  expect(KNOWN_ROUTE_PATHS).toEqual(['/', '/projects', '/utils', ...TOOL_PATHS, '/lab', ...LAB_PATHS]);
  expect(STATIC_HTML_OUTPUTS).toEqual([
    'projects/index.html',
    'utils/index.html',
    ...tools.map(tool => `${tool.href.slice(1)}/index.html`),
    'lab/index.html',
    ...LAB_PATHS.map(path => `${path.slice(1)}/index.html`),
    'projects.html',
    'utils.html',
  ]);
});

test('Snowflake query id resolution handles valid, empty, invalid, and duplicate queries', () => {
  expect(resolveSnowflakeQueryId(new URLSearchParams(''))).toBe('7417490728722449');
  expect(resolveSnowflakeQueryId(new URLSearchParams('other=1'))).toBe('7417490728722449');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id='))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id'))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=0'))).toBe('0');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=9223372036854775807'))).toBe('9223372036854775807');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=9223372036854775808'))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=-1'))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=abc'))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=123abc'))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=+123'))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=1&id=2'))).toBe('');
  expect(resolveSnowflakeQueryId(new URLSearchParams('id=0&id=0'))).toBe('');
});

test.each(tools)('$href has a page and both catalog translations', async ({ id, load }) => {
  for (const locale of [en, ru]) {
    expect(locale.data[id]).toMatchObject({ title: expect.stringMatching(/\S/), description: expect.stringMatching(/\S/) });
  }
  expect((await load()).default).toBeTypeOf('function');
});
