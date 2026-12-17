import { expect, test } from 'vitest';
import { decodeSnowflake, isValidLayout, parseId } from './snowflake';

test('accepts zero and signed long maximum without rounding', () => {
  expect(parseId('0')).toBe(0n);
  expect(parseId('9223372036854775807')).toBe(9223372036854775807n);
  expect(parseId('9223372036854775808')).toBeNull();
  expect(decodeSnowflake(0n, { nodeIdBits: 10, counterBits: 12 })).toEqual({
    timestamp: 0n, nodeId: 0n, counter: 0n,
  });
});

test('reserves the sign bit', () => {
  expect(isValidLayout({ nodeIdBits: 32, counterBits: 32 })).toBe(false);
});
