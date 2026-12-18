import { expect, test } from 'vitest';
import { KNOWN_ROUTE_PATHS, LAB_PATHS, STATIC_HTML_OUTPUTS } from '../tools/paths';
import { getLabCopy } from './copy';
import {
  ANSWER_CHOICES,
  CORRECT_ANSWER,
  KAFKA_EVENTS,
  WINDOW_CLOSE_MIN,
  WINDOW_END_MIN,
  WINDOW_START_MIN,
  evaluateWindowScenario,
} from './kafkaStreamsModel';
import { labEntries, loadLabCatalog } from './registry';

test('default scenario tracks ordered partition stream time across out-of-order arrivals', () => {
  expect(KAFKA_EVENTS.map((ev) => ev.order)).toEqual([1, 2, 3, 4, 5]);
  expect(KAFKA_EVENTS.map((ev) => ev.timestamp)).toEqual(['10:01', '10:06', '10:04', '10:07', '10:03']);
  expect(KAFKA_EVENTS.map((ev) => ev.streamTimeMin)).toEqual([1, 6, 6, 7, 7]);
  expect(KAFKA_EVENTS.map((ev) => ev.streamTimeLabel)).toEqual(['10:01', '10:06', '10:06', '10:07', '10:07']);
  expect(KAFKA_EVENTS.map((ev) => ev.isOutOfOrder)).toEqual([false, false, true, false, true]);

  for (let i = 1; i < KAFKA_EVENTS.length; i += 1) {
    expect(KAFKA_EVENTS[i].streamTimeMin).toBeGreaterThanOrEqual(KAFKA_EVENTS[i - 1].streamTimeMin);
  }
});

test('window closes at exact equality streamTime === windowEnd + grace', () => {
  expect(WINDOW_CLOSE_MIN).toBe(WINDOW_END_MIN + 2);
  expect(KAFKA_EVENTS.map((ev) => ev.outcome)).toEqual([
    'counted',
    'other_window',
    'accepted_late',
    'closes_grace',
    'dropped_late',
  ]);

  // Half-open [10:00, 10:05): 10:00 is counted, 10:05 is in the next window.
  const boundaryEvents = evaluateWindowScenario([WINDOW_START_MIN, WINDOW_END_MIN, 4, 7, 8, 2]);
  expect(boundaryEvents.map((ev) => ev.inTargetWindow)).toEqual([true, false, true, false, false, true]);
  expect(boundaryEvents.map((ev) => ev.outcome)).toEqual([
    'counted',
    'other_window',
    'accepted_late',
    'closes_grace',
    'other_window',
    'dropped_late',
  ]);
  expect(boundaryEvents.map((ev) => ev.windowCountAfter)).toEqual([1, 1, 2, 2, 2, 2]);

  // Zero grace closes immediately at equality streamTime === windowEnd (10:05).
  const zeroGrace = evaluateWindowScenario([1, 5, 4], { graceMinutes: 0 });
  expect(zeroGrace.map((ev) => ev.outcome)).toEqual(['counted', 'closes_grace', 'dropped_late']);
  expect(zeroGrace.map((ev) => ev.windowCountAfter)).toEqual([1, 1, 1]);
});

test('answer choices cover every purchase count from one to five', () => {
  expect(ANSWER_CHOICES).toEqual([1, 2, 3, 4, 5]);
  expect(getLabCopy('ru').kafka.choiceAria(5)).toBe('5 покупок');
  expect(getLabCopy('en').kafka.choiceAria(5)).toBe('5 purchases');
});

test('running and final counts match accepted records', () => {
  expect(KAFKA_EVENTS.map((ev) => ev.windowCountAfter)).toEqual([1, 1, 2, 2, 2]);
  expect(CORRECT_ANSWER).toBe(2);
  expect(ANSWER_CHOICES).toContain(CORRECT_ANSWER);

  const acceptedCount = KAFKA_EVENTS.filter(
    (ev) => ev.outcome === 'counted' || ev.outcome === 'accepted_late',
  ).length;
  expect(acceptedCount).toBe(CORRECT_ANSWER);

  const allInOrder = evaluateWindowScenario([0, 2, 4]);
  expect(allInOrder.map((ev) => ev.outcome)).toEqual(['counted', 'counted', 'counted']);
  expect(allInOrder[allInOrder.length - 1].windowCountAfter).toBe(3);

  const closedBeforeArrival = evaluateWindowScenario([7, 1, 4]);
  expect(closedBeforeArrival.map((ev) => ev.outcome)).toEqual(['closes_grace', 'dropped_late', 'dropped_late']);
  expect(closedBeforeArrival[closedBeforeArrival.length - 1].windowCountAfter).toBe(0);
});

test('lab routes, lazy pages, static HTML outputs, and RU/EN copy are wired consistently', async () => {
  const hrefs = labEntries.map((entry) => entry.href);
  expect(new Set(hrefs).size).toBe(hrefs.length);
  expect(hrefs).toEqual(LAB_PATHS);
  expect(hrefs).toContain('/lab/kafka-streams');

  expect(KNOWN_ROUTE_PATHS).toEqual(expect.arrayContaining(['/lab', '/lab/kafka-streams']));
  expect(STATIC_HTML_OUTPUTS).toEqual(expect.arrayContaining(['lab/index.html', 'lab/kafka-streams/index.html']));

  expect((await loadLabCatalog()).default).toBeTypeOf('function');
  for (const entry of labEntries) {
    expect((await entry.load()).default).toBeTypeOf('function');
  }

  for (const lang of ['en', 'ru'] as const) {
    const copy = getLabCopy(lang);
    expect(copy.catalog.title).toMatch(/\S/);
    expect(copy.catalog.itemTitle).toMatch(/\S/);
    expect(copy.kafka.problemStatement).toMatch(/\S/);
    expect(copy.kafka.question).toMatch(/\S/);
    expect(copy.kafka.walkthrough.reasons).toHaveLength(KAFKA_EVENTS.length);
  }
});
