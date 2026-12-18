const CEIL_TOLERANCE = 1e-12;

export interface TopicSizing {
  target: number;
  write: number;
  reads: number[];
  minimum: number;
  recommended: number;
}

function isPositiveFinite(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function ceilPartitions(throughput: number, rate: number): number {
  const ratio = throughput / rate;
  const nearest = Math.round(ratio);
  if (nearest >= 1 && ratio > nearest && ratio - nearest <= CEIL_TOLERANCE * nearest) {
    return nearest;
  }
  return Math.ceil(ratio);
}

export function sizeTopic(
  peak: number,
  reservePct: number,
  writeRate: number,
  rates: readonly number[],
): TopicSizing | null {
  if (
    !isPositiveFinite(peak) ||
    !Number.isFinite(reservePct) ||
    reservePct < 0 ||
    !isPositiveFinite(writeRate) ||
    !Array.isArray(rates) ||
    rates.length === 0 ||
    rates.some((rate) => !isPositiveFinite(rate))
  ) {
    return null;
  }

  const target = peak + (peak * reservePct) / 100;
  if (!Number.isFinite(target)) {
    return null;
  }

  const write = ceilPartitions(target, writeRate);
  const reads = rates.map((rate) => ceilPartitions(target, rate));

  let minimum = ceilPartitions(peak, writeRate);
  for (const rate of rates) {
    const readMin = ceilPartitions(peak, rate);
    if (readMin > minimum) {
      minimum = readMin;
    }
  }

  let recommended = write;
  for (const read of reads) {
    if (read > recommended) {
      recommended = read;
    }
  }

  if (!Number.isFinite(minimum) || !Number.isFinite(recommended)) {
    return null;
  }

  return {
    target,
    write,
    reads,
    minimum,
    recommended,
  };
}
