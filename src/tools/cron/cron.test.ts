import { expect, test } from 'vitest';
import { nextRuns, parseCron } from './cron';

test('weekday preset skips the weekend and excludes the starting instant', () => {
  const parsed = parseCron('0 9 * * MON-FRI');
  if (!parsed.ok) throw new Error('Rejected weekday preset');
  const friday = new Date(2026, 0, 2, 9);
  expect(nextRuns(parsed.cron, friday, 2)).toEqual([
    new Date(2026, 0, 5, 9),
    new Date(2026, 0, 6, 9),
  ]);
});

test('invalid minute identifies the field', () => {
  expect(parseCron('60 9 * * *')).toMatchObject({ ok: false, error: { field: 'minute' } });
});
