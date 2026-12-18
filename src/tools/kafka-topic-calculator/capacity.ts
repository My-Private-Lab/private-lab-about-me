export type ByteUnit = 'B' | 'kB' | 'MB' | 'GB' | 'TB' | 'KiB' | 'MiB' | 'GiB' | 'TiB';

export interface GroupCapacity {
  writeCapacity: number;
  sustainableRate: number;
  maxAssignedPartitions: number;
  idleConsumers: number;
  minConsumersForPeak: number | null;
}

export interface LagProjection {
  growthPerSec: number;
  recoverySeconds: number | null;
}

export interface StorageInput {
  avgRate: number;
  messageSize: number;
  sizeUnit: ByteUnit;
  retentionSeconds: number;
  compressionRatio: number;
  rf: number;
  brokers: number;
}

export interface StorageEstimate {
  bytesPerSec: number;
  bytesPerDay: number;
  logicalBytes: number;
  physicalBytes: number;
  bytesPerBroker: number;
}

const RATIO_TOLERANCE = 1e-12;

const BYTE_FACTORS: Record<ByteUnit, number> = {
  B: 1,
  kB: 1e3,
  MB: 1e6,
  GB: 1e9,
  TB: 1e12,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
  TiB: 1024 ** 4,
};

function isPositiveFinite(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function isNonNegativeFinite(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

function isPositiveInt(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

function isNonNegativeInt(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

function floorRatio(numerator: number, denominator: number): number {
  const ratio = numerator / denominator;
  const nearest = Math.round(ratio);
  if (nearest >= 1 && ratio < nearest && nearest - ratio <= RATIO_TOLERANCE * nearest) {
    return nearest;
  }
  return Math.floor(ratio);
}

function snapNearZeroDiff(left: number, right: number): number {
  const diff = left - right;
  if (Math.abs(diff) <= RATIO_TOLERANCE * Math.max(Math.abs(left), Math.abs(right))) {
    return 0;
  }
  return diff;
}

export function evaluateGroupCapacity(
  partitions: number,
  consumers: number,
  consumerRate: number,
  writeRate: number,
  peak: number,
): GroupCapacity | null {
  if (
    !isPositiveInt(partitions) ||
    !isNonNegativeInt(consumers) ||
    !isPositiveFinite(consumerRate) ||
    !isPositiveFinite(writeRate) ||
    !isPositiveFinite(peak)
  ) {
    return null;
  }

  const writeCapacity = partitions * writeRate;
  const maxAssignedPartitions = consumers === 0 ? 0 : Math.ceil(partitions / consumers);
  const sustainableRate = consumers === 0 ? 0 : (partitions * consumerRate) / maxAssignedPartitions;
  if (!Number.isFinite(writeCapacity) || !Number.isFinite(sustainableRate)) {
    return null;
  }

  const maxPerConsumer = floorRatio(partitions * consumerRate, peak);
  const minConsumersForPeak = maxPerConsumer < 1 ? null : Math.ceil(partitions / maxPerConsumer);

  return {
    writeCapacity,
    sustainableRate,
    maxAssignedPartitions,
    idleConsumers: Math.max(0, consumers - partitions),
    minConsumersForPeak,
  };
}

export function projectLag(
  partitions: number,
  consumers: number,
  consumerRate: number,
  inputRate: number,
  initialLag: number,
): LagProjection | null {
  if (
    !isPositiveInt(partitions) ||
    !isNonNegativeInt(consumers) ||
    !isPositiveFinite(consumerRate) ||
    !isNonNegativeFinite(inputRate) ||
    !isNonNegativeFinite(initialLag)
  ) {
    return null;
  }

  if (consumers === 0) {
    return {
      growthPerSec: inputRate,
      recoverySeconds: initialLag === 0 && inputRate === 0 ? 0 : null,
    };
  }

  const lightPartitions = Math.floor(partitions / consumers);
  const busyCount = partitions % consumers;
  const lightCount = consumers - busyCount;
  const totalSingleCapacity = partitions * consumerRate;

  const busyExcess =
    busyCount > 0 ? Math.max(0, snapNearZeroDiff((lightPartitions + 1) * inputRate, totalSingleCapacity) / partitions) : 0;
  const lightExcess =
    lightCount > 0 ? Math.max(0, snapNearZeroDiff(lightPartitions * inputRate, totalSingleCapacity) / partitions) : 0;
  const growthPerSec = busyCount * busyExcess + lightCount * lightExcess;
  if (!Number.isFinite(growthPerSec)) {
    return null;
  }

  const maxAssigned = Math.ceil(partitions / consumers);
  const netScaledDrain = snapNearZeroDiff(totalSingleCapacity, maxAssigned * inputRate);
  if (!Number.isFinite(netScaledDrain)) {
    return null;
  }

  let recoverySeconds: number | null = null;
  if (growthPerSec === 0) {
    if (initialLag === 0) {
      recoverySeconds = 0;
    } else if (netScaledDrain > 0) {
      const seconds = (initialLag * maxAssigned) / netScaledDrain;
      if (!Number.isFinite(seconds)) {
        return null;
      }
      recoverySeconds = seconds;
    }
  }

  return { growthPerSec, recoverySeconds };
}

export function outageLag(inputRate: number, outageSeconds: number): number | null {
  if (!isNonNegativeFinite(inputRate) || !isNonNegativeFinite(outageSeconds)) {
    return null;
  }
  const lag = inputRate * outageSeconds;
  return Number.isFinite(lag) ? lag : null;
}

export function convertBytes(bytes: number, toUnit: ByteUnit, fromUnit: ByteUnit = 'B'): number | null {
  if (!isNonNegativeFinite(bytes) || !(toUnit in BYTE_FACTORS) || !(fromUnit in BYTE_FACTORS)) {
    return null;
  }
  const converted = (bytes * BYTE_FACTORS[fromUnit]) / BYTE_FACTORS[toUnit];
  return Number.isFinite(converted) ? converted : null;
}

export function estimateStorage(input: StorageInput): StorageEstimate | null {
  if (
    !input ||
    !isPositiveFinite(input.avgRate) ||
    !isPositiveFinite(input.messageSize) ||
    !(input.sizeUnit in BYTE_FACTORS) ||
    !isPositiveFinite(input.retentionSeconds) ||
    !isPositiveFinite(input.compressionRatio) ||
    !isPositiveInt(input.rf) ||
    !isPositiveInt(input.brokers) ||
    input.rf > input.brokers
  ) {
    return null;
  }

  const bytesPerSec = input.avgRate * input.messageSize * BYTE_FACTORS[input.sizeUnit] * input.compressionRatio;
  const bytesPerDay = bytesPerSec * 86400;
  const logicalBytes = bytesPerSec * input.retentionSeconds;
  const physicalBytes = logicalBytes * input.rf;
  const bytesPerBroker = physicalBytes / input.brokers;

  if (![bytesPerSec, bytesPerDay, logicalBytes, physicalBytes, bytesPerBroker].every(Number.isFinite)) {
    return null;
  }

  return { bytesPerSec, bytesPerDay, logicalBytes, physicalBytes, bytesPerBroker };
}

export function rateFromBatch(batchSize: number, batchMs: number, parallelism = 1): number | null {
  if (!isPositiveInt(batchSize) || !isPositiveFinite(batchMs) || !isPositiveInt(parallelism)) {
    return null;
  }
  const rate = (1000 * batchSize * parallelism) / batchMs;
  return Number.isFinite(rate) ? rate : null;
}
