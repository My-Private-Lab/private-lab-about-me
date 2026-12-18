import { describe, expect, test } from 'vitest';
import { sizeTopic } from './sizing';

describe('sizeTopic', () => {
  test('matches the control example from the specification', () => {
    expect(sizeTopic(12000, 25, 6000, [1500])).toEqual({
      target: 15000,
      write: 3,
      reads: [10],
      minimum: 8,
      recommended: 10,
    });
  });

  test('picks the slowest consumer group across multiple groups and preserves order', () => {
    expect(sizeTopic(12000, 25, 6000, [3000, 1000, 2000])).toEqual({
      target: 15000,
      write: 3,
      reads: [5, 15, 8],
      minimum: 12,
      recommended: 15,
    });
  });

  test('uses write partitions when producer write rate is the bottleneck', () => {
    expect(sizeTopic(10000, 50, 1000, [4000, 3000])).toEqual({
      target: 15000,
      write: 15,
      reads: [4, 5],
      minimum: 10,
      recommended: 15,
    });
  });

  test('handles exact division and write/read equality without rounding up', () => {
    expect(sizeTopic(10000, 25, 2500, [2500, 5000])).toEqual({
      target: 12500,
      write: 5,
      reads: [5, 3],
      minimum: 4,
      recommended: 5,
    });
  });

  test('allows zero reserve where target equals peak and recommended equals minimum', () => {
    expect(sizeTopic(12000, 0, 6000, [1500])).toEqual({
      target: 12000,
      write: 2,
      reads: [8],
      minimum: 8,
      recommended: 8,
    });
  });

  test('supports fractional peak and fractional write/read rates', () => {
    expect(sizeTopic(10, 25, 4.5, [2.5, 0.75])).toEqual({
      target: 12.5,
      write: 3,
      reads: [5, 17],
      minimum: 14,
      recommended: 17,
    });

    expect(sizeTopic(1.5, 50, 0.5, [0.25])).toEqual({
      target: 2.25,
      write: 5,
      reads: [9],
      minimum: 6,
      recommended: 9,
    });

    expect(sizeTopic(0.5, 0, 10, [5])).toEqual({
      target: 0.5,
      write: 1,
      reads: [1],
      minimum: 1,
      recommended: 1,
    });
  });

  test('returns null for invalid peak, reserve, write rate, or consumer rates', () => {
    const invalidCases: Array<[number, number, number, number[]]> = [
      [0, 25, 6000, [1500]],
      [-100, 25, 6000, [1500]],
      [Number.NaN, 25, 6000, [1500]],
      [Number.POSITIVE_INFINITY, 25, 6000, [1500]],
      [Number.NEGATIVE_INFINITY, 25, 6000, [1500]],
      [12000, -1, 6000, [1500]],
      [12000, Number.NaN, 6000, [1500]],
      [12000, Number.POSITIVE_INFINITY, 6000, [1500]],
      [12000, Number.NEGATIVE_INFINITY, 6000, [1500]],
      [12000, 25, 0, [1500]],
      [12000, 25, -6000, [1500]],
      [12000, 25, Number.NaN, [1500]],
      [12000, 25, Number.POSITIVE_INFINITY, [1500]],
      [12000, 25, Number.NEGATIVE_INFINITY, [1500]],
      [12000, 25, 6000, []],
      [12000, 25, 6000, [1500, 0]],
      [12000, 25, 6000, [1500, -500]],
      [12000, 25, 6000, [1500, Number.NaN]],
      [12000, 25, 6000, [1500, Number.POSITIVE_INFINITY]],
      [12000, 25, 6000, [Number.NEGATIVE_INFINITY]],
      [Number.MAX_VALUE, 100, 6000, [1500]],
    ];

    for (const [peak, reservePct, writeRate, rates] of invalidCases) {
      expect(sizeTopic(peak, reservePct, writeRate, rates)).toBeNull();
    }
  });
});
