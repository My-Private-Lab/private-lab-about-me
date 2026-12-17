import { expect, test } from 'vitest';
import { en } from '../i18n/en';
import { ru } from '../i18n/ru';
import { tools } from './registry';

test('tool routes are unique and preserve existing bookmarks', () => {
  const paths = tools.map(tool => tool.href);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toEqual(expect.arrayContaining(['/utils/jwt', '/utils/cron', '/utils/snowflake']));
});

test.each(tools)('$href has a page and both catalog translations', async ({ id, load }) => {
  for (const locale of [en, ru]) {
    expect(locale.data[id]).toMatchObject({ title: expect.stringMatching(/\S/), description: expect.stringMatching(/\S/) });
  }
  expect((await load()).default).toBeTypeOf('function');
});
