import { describe, expect, test } from 'vitest';
import { convertBytes, estimateStorage, evaluateGroupCapacity, outageLag, projectLag, rateFromBatch } from './capacity';

describe('evaluateGroupCapacity', () => {
  test('handles uneven assignment, idle consumers, stopped group, and min consumers for peak', () => {
    expect(evaluateGroupCapacity(10, 4, 1500, 6000, 5000)).toEqual({
      writeCapacity: 60000, sustainableRate: 5000, maxAssignedPartitions: 3, idleConsumers: 0, minConsumersForPeak: 4,
    });
    expect(evaluateGroupCapacity(10, 8, 1500, 6000, 12000)).toEqual({
      writeCapacity: 60000, sustainableRate: 7500, maxAssignedPartitions: 2, idleConsumers: 0, minConsumersForPeak: 10,
    });
    expect(evaluateGroupCapacity(4, 6, 1500, 6000, 4500)).toEqual({
      writeCapacity: 24000, sustainableRate: 6000, maxAssignedPartitions: 1, idleConsumers: 2, minConsumersForPeak: 4,
    });
    expect(evaluateGroupCapacity(4, 0, 1500, 6000, 7000)).toEqual({
      writeCapacity: 24000, sustainableRate: 0, maxAssignedPartitions: 0, idleConsumers: 0, minConsumersForPeak: null,
    });
  });
});

describe('projectLag and outageLag', () => {
  test('computes slowest-bucket recovery, busy-vs-light growth, idle excess, equality, and outage lag', () => {
    expect(projectLag(10, 4, 1500, 4000, 2000)).toEqual({ growthPerSec: 0, recoverySeconds: 2 });
    expect(projectLag(10, 4, 1500, 5000, 1000)).toEqual({ growthPerSec: 0, recoverySeconds: null });
    expect(projectLag(10, 4, 1500, 5000, 0)).toEqual({ growthPerSec: 0, recoverySeconds: 0 });
    expect(projectLag(10, 4, 1500, 6000, 1000)).toEqual({ growthPerSec: 600, recoverySeconds: null });
    expect(projectLag(10, 4, 1500, 8000, 0)).toEqual({ growthPerSec: 2000, recoverySeconds: null });
    expect(projectLag(4, 6, 1500, 8000, 0)).toEqual({ growthPerSec: 2000, recoverySeconds: null });
    expect(projectLag(10, 0, 1500, 4000, 500)).toEqual({ growthPerSec: 4000, recoverySeconds: null });
    expect(outageLag(4000, 90)).toBe(360000);
    expect(outageLag(4000, 0)).toBe(0);
  });
});

describe('estimateStorage, convertBytes, and rateFromBatch', () => {
  test('converts decimal/binary units, estimates RF storage, and derives batch rate', () => {
    expect(convertBytes(1000000, 'MB')).toBe(1);
    expect(convertBytes(1048576, 'MiB')).toBe(1);
    expect(convertBytes(1, 'KiB', 'GiB')).toBe(1048576);
    expect(estimateStorage({ avgRate: 1000, messageSize: 2, sizeUnit: 'KiB', retentionSeconds: 172800, compressionRatio: 0.5, rf: 3, brokers: 4 })).toEqual({
      bytesPerSec: 1024000, bytesPerDay: 88473600000, logicalBytes: 176947200000, physicalBytes: 530841600000, bytesPerBroker: 132710400000,
    });
    expect(rateFromBatch(500, 250)).toBe(2000);
    expect(rateFromBatch(100, 50, 4)).toBe(8000);
  });

  test('returns null for invalid inputs', () => {
    for (const invalid of [
      evaluateGroupCapacity(0, 4, 1500, 6000, 5000), evaluateGroupCapacity(2.5, 4, 1500, 6000, 5000),
      evaluateGroupCapacity(10, -1, 1500, 6000, 5000), evaluateGroupCapacity(10, 4, 0, 6000, 5000),
      evaluateGroupCapacity(10, 4, 1500, -1, 5000), evaluateGroupCapacity(10, 4, 1500, 6000, Number.NaN),
      projectLag(0, 4, 1500, 4000, 0), projectLag(10, -1, 1500, 4000, 0), projectLag(10, 4, 0, 4000, 0),
      projectLag(10, 4, 1500, -1, 0), projectLag(10, 4, 1500, 4000, -1), outageLag(-1, 10), outageLag(10, Number.NaN),
      convertBytes(-1, 'MB'), convertBytes(Number.POSITIVE_INFINITY, 'KiB'),
      estimateStorage({ avgRate: 0, messageSize: 1, sizeUnit: 'kB', retentionSeconds: 60, compressionRatio: 1, rf: 1, brokers: 1 }),
      estimateStorage({ avgRate: 10, messageSize: 1, sizeUnit: 'kB', retentionSeconds: 60, compressionRatio: 0, rf: 1, brokers: 1 }),
      estimateStorage({ avgRate: 10, messageSize: 1, sizeUnit: 'kB', retentionSeconds: 60, compressionRatio: 1, rf: 4, brokers: 3 }),
      estimateStorage({ avgRate: 10, messageSize: 1, sizeUnit: 'kB', retentionSeconds: 60, compressionRatio: 1, rf: 1.5, brokers: 3 }),
      rateFromBatch(0, 50), rateFromBatch(1.5, 50), rateFromBatch(10, 0), rateFromBatch(10, 50, 0),
    ]) expect(invalid).toBeNull();
  });
});
