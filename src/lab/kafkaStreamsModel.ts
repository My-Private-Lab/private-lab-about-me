export type EventOutcome = 'counted' | 'other_window' | 'accepted_late' | 'closes_grace' | 'dropped_late';

export interface PurchaseEvent {
  /** 1-based arrival order in the single partition. */
  order: number;
  /** Minutes after 10:00 (e.g. 1 => 10:01). */
  eventMin: number;
  /** Formatted event timestamp (e.g. '10:01'). */
  timestamp: string;
  /** Running maximum event timestamp observed up to and including this record. */
  streamTimeMin: number;
  /** Formatted partition stream time after receiving this record. */
  streamTimeLabel: string;
  /** Whether the record timestamp falls inside the target window [start, end). */
  inTargetWindow: boolean;
  /** Whether event time is strictly behind current partition stream time. */
  isOutOfOrder: boolean;
  /** Outcome for the target window after applying stream-time grace logic. */
  outcome: EventOutcome;
  /** Running count for the target window after processing this event. */
  windowCountAfter: number;
}

export interface WindowScenarioConfig {
  windowStartMin?: number;
  windowEndMin?: number;
  graceMinutes?: number;
}

export const WINDOW_START_MIN = 0;
export const WINDOW_END_MIN = 5;
export const GRACE_MINUTES = 2;
export const WINDOW_CLOSE_MIN = WINDOW_END_MIN + GRACE_MINUTES; // 7 => 10:07
export const AXIS_MIN = 0;
export const AXIS_MAX = 9; // 10:00 .. 10:09

export const ANSWER_CHOICES = [1, 2, 3, 4, 5] as const;
export type AnswerChoice = (typeof ANSWER_CHOICES)[number];

const RAW_ARRIVAL_MINUTES = [1, 6, 4, 7, 3] as const;

export function formatTime(minutesAfterTen: number): string {
  return `10:${String(minutesAfterTen).padStart(2, '0')}`;
}

/**
 * Evaluates a single-partition arrival sequence against a half-open tumbling window
 * `[windowStartMin, windowEndMin)` with `graceMinutes` tracked by partition stream time.
 */
export function evaluateWindowScenario(
  arrivalMinutes: readonly number[],
  config: WindowScenarioConfig = {},
): PurchaseEvent[] {
  const windowStartMin = config.windowStartMin ?? WINDOW_START_MIN;
  const windowEndMin = config.windowEndMin ?? WINDOW_END_MIN;
  const graceMinutes = config.graceMinutes ?? GRACE_MINUTES;
  const windowCloseMin = windowEndMin + graceMinutes;

  let runningMax = -Infinity;
  let windowCount = 0;
  let graceClosed = false;

  return arrivalMinutes.map((eventMin, index) => {
    runningMax = Math.max(runningMax, eventMin);
    const inTargetWindow = eventMin >= windowStartMin && eventMin < windowEndMin;
    const isOutOfOrder = eventMin < runningMax;

    let outcome: EventOutcome;
    if (inTargetWindow) {
      // Kafka Streams accepts a record into [start, end) while streamTime < end + grace.
      // At equality (streamTime === end + grace), the window is closed and the record is dropped.
      if (runningMax < windowCloseMin) {
        windowCount += 1;
        outcome = isOutOfOrder ? 'accepted_late' : 'counted';
      } else {
        outcome = 'dropped_late';
      }
    } else if (!graceClosed && runningMax >= windowCloseMin) {
      graceClosed = true;
      outcome = 'closes_grace';
    } else {
      outcome = 'other_window';
    }

    return {
      order: index + 1,
      eventMin,
      timestamp: formatTime(eventMin),
      streamTimeMin: runningMax,
      streamTimeLabel: formatTime(runningMax),
      inTargetWindow,
      isOutOfOrder,
      outcome,
      windowCountAfter: windowCount,
    };
  });
}

export const KAFKA_EVENTS: readonly PurchaseEvent[] = evaluateWindowScenario(RAW_ARRIVAL_MINUTES);
export const CORRECT_ANSWER: AnswerChoice = KAFKA_EVENTS[KAFKA_EVENTS.length - 1].windowCountAfter as AnswerChoice;
