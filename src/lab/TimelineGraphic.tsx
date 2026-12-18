import { useId, type KeyboardEvent } from 'react';
import type { LabCopy } from './copy';
import {
  AXIS_MAX,
  AXIS_MIN,
  KAFKA_EVENTS,
  WINDOW_CLOSE_MIN,
  WINDOW_END_MIN,
  WINDOW_START_MIN,
  formatTime,
  type EventOutcome,
  type PurchaseEvent,
} from './kafkaStreamsModel';
import { useNarrowViewport } from './useNarrowViewport';
import styles from './Lab.module.css';

type TimelineGraphicProps =
  | {
      mode: 'preview';
      copy: LabCopy['kafka']['svg'];
      /** Accessible label override for catalog preview. */
      ariaLabel?: string;
    }
  | {
      mode: 'interactive';
      copy: LabCopy['kafka']['svg'];
      /** Whether the user has checked their answer (unlocks outcomes and full reasoning visuals). */
      revealed: boolean;
      /** 1-based highlighted arrival step. */
      activeStep: number;
      /** Called when the user selects an event row directly. */
      onSelectStep: (step: number) => void;
      /** Accessible label override. */
      ariaLabel?: string;
    };

const ALL_MINUTES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const COMPACT_TICKS = new Set<number>([0, 3, 5, 7, 9]);
const PREVIEW_TICKS = new Set<number>([0, 5, 7, 9]);

function isAcceptedOutcome(outcome: EventOutcome): boolean {
  return outcome === 'counted' || outcome === 'accepted_late';
}

function isDroppedOutcome(outcome: EventOutcome): boolean {
  return outcome === 'dropped_late';
}

function getDotStyle(
  event: PurchaseEvent,
  revealed: boolean,
  isFuture: boolean,
  isActive: boolean,
): { fill: string; stroke: string; strokeWidth: number; cross: boolean } {
  if (isFuture) {
    return {
      fill: 'var(--lab-canvas)',
      stroke: 'var(--color-outline)',
      strokeWidth: 1.5,
      cross: false,
    };
  }
  if (!revealed) {
    return isActive
      ? {
          fill: 'var(--color-primary)',
          stroke: 'var(--color-primary)',
          strokeWidth: 2,
          cross: false,
        }
      : {
          fill: 'var(--color-on-surface)',
          stroke: 'var(--color-on-surface)',
          strokeWidth: 1.5,
          cross: false,
        };
  }
  if (isAcceptedOutcome(event.outcome)) {
    return {
      fill: 'var(--color-primary)',
      stroke: 'var(--color-primary)',
      strokeWidth: 2,
      cross: false,
    };
  }
  if (isDroppedOutcome(event.outcome)) {
    return {
      fill: 'var(--lab-canvas)',
      stroke: 'var(--color-error)',
      strokeWidth: 2,
      cross: true,
    };
  }
  return {
    fill: 'var(--lab-canvas)',
    stroke: 'var(--color-outline)',
    strokeWidth: 2,
    cross: false,
  };
}

export function TimelineGraphic(props: TimelineGraphicProps) {
  const narrow = useNarrowViewport();
  const rawId = useId();
  const hatchId = `lab-grace-hatch-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { copy, ariaLabel } = props;

  if (props.mode === 'preview') {
    const width = 340;
    const height = 164;
    const plotLeft = 22;
    const plotRight = 322;
    const plotTop = 24;
    const plotBottom = 132;
    const axisY = 136;
    const scaleX = (min: number) =>
      plotLeft + ((min - AXIS_MIN) / (AXIS_MAX - AXIS_MIN)) * (plotRight - plotLeft);

    const winX = scaleX(WINDOW_START_MIN);
    const winEndX = scaleX(WINDOW_END_MIN);
    const closeX = scaleX(WINDOW_CLOSE_MIN);
    const rowY = (index: number) => plotTop + 16 + index * 19;

    const pathPoints = KAFKA_EVENTS.map((ev, i) => `${scaleX(ev.eventMin)},${rowY(i)}`).join(' ');

    return (
      <svg
        className={styles.svg}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel ?? copy.ariaLabel}
      >
        <defs>
          <pattern id={hatchId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--lab-grace-hatch)" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Window and grace bands */}
        <rect
          x={winX}
          y={plotTop}
          width={winEndX - winX}
          height={plotBottom - plotTop}
          fill="var(--lab-window-fill)"
        />
        <rect
          x={winEndX}
          y={plotTop}
          width={closeX - winEndX}
          height={plotBottom - plotTop}
          fill="var(--lab-grace-fill)"
        />
        <rect
          x={winEndX}
          y={plotTop}
          width={closeX - winEndX}
          height={plotBottom - plotTop}
          fill={`url(#${hatchId})`}
        />

        {/* Region labels */}
        <text
          x={(winX + winEndX) / 2}
          y={15}
          textAnchor="middle"
          className={styles.svgRegionPrimary}
          fontSize="10.5"
        >
          {copy.windowTag}
        </text>
        <text
          x={(winEndX + closeX) / 2}
          y={15}
          textAnchor="middle"
          className={styles.svgRegionGrace}
          fontSize="10.5"
        >
          {copy.graceTag}
        </text>

        {/* Boundary lines */}
        <line x1={winEndX} y1={plotTop} x2={winEndX} y2={axisY} stroke="var(--lab-window-stroke)" strokeWidth="1.25" />
        <line
          x1={closeX}
          y1={plotTop}
          x2={closeX}
          y2={axisY}
          stroke="var(--lab-grace-stroke)"
          strokeWidth="1.25"
          strokeDasharray="3 3"
        />

        {/* Row guides */}
        {KAFKA_EVENTS.map((ev, index) => (
          <line
            key={`guide-${ev.order}`}
            x1={plotLeft}
            y1={rowY(index)}
            x2={plotRight}
            y2={rowY(index)}
            stroke="var(--color-outline-variant)"
            strokeWidth="1"
          />
        ))}

        {/* Arrival sequence cadence line */}
        <polyline
          points={pathPoints}
          fill="none"
          stroke="var(--color-outline)"
          strokeOpacity="0.45"
          strokeWidth="1.25"
          strokeDasharray="2 3"
        />

        {/* Neutral event markers */}
        {KAFKA_EVENTS.map((ev, index) => (
          <circle
            key={ev.order}
            cx={scaleX(ev.eventMin)}
            cy={rowY(index)}
            r="4.5"
            fill="var(--color-on-surface)"
            stroke="var(--lab-canvas)"
            strokeWidth="1.5"
          />
        ))}

        {/* Time axis */}
        <line x1={plotLeft} y1={axisY} x2={plotRight} y2={axisY} stroke="var(--color-outline)" strokeWidth="1" />
        {ALL_MINUTES.map((min) => {
          const x = scaleX(min);
          const labeled = PREVIEW_TICKS.has(min);
          return (
            <g key={`tick-${min}`}>
              <line
                x1={x}
                y1={axisY}
                x2={x}
                y2={labeled ? axisY + 5 : axisY + 3}
                stroke="var(--color-outline)"
                strokeWidth="1"
              />
              {labeled && (
                <text
                  x={x}
                  y={axisY + 18}
                  textAnchor={min === AXIS_MAX ? 'end' : min === AXIS_MIN ? 'start' : 'middle'}
                  className={styles.svgTick}
                  fontSize="10.5"
                >
                  {formatTime(min)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  const { revealed, activeStep, onSelectStep } = props;

  const width = narrow ? 360 : 880;
  const height = narrow ? 282 : 304;

  const plotLeft = narrow ? 36 : 56;
  const plotRight = narrow ? 342 : 848;
  const plotTop = narrow ? 52 : 58;
  const plotBottom = narrow ? 232 : 250;
  const axisY = plotBottom + 8;
  const regionLabelY = narrow ? 14 : 16;
  const tickLabelY = axisY + (narrow ? 22 : 24);

  const rowGap = (plotBottom - plotTop) / 5;
  const rowY = (index: number) => plotTop + rowGap * (index + 0.5);
  const scaleX = (min: number) =>
    plotLeft + ((min - AXIS_MIN) / (AXIS_MAX - AXIS_MIN)) * (plotRight - plotLeft);

  const winX = scaleX(WINDOW_START_MIN);
  const winEndX = scaleX(WINDOW_END_MIN);
  const closeX = scaleX(WINDOW_CLOSE_MIN);

  const activeEvent = KAFKA_EVENTS[Math.min(Math.max(activeStep, 1), KAFKA_EVENTS.length) - 1];
  const activeStreamX = scaleX(activeEvent.streamTimeMin);

  const pillWidth = narrow ? 96 : 118;
  const pillHalf = pillWidth / 2;
  const clampedPillCenter = Math.min(Math.max(activeStreamX, plotLeft + pillHalf - 10), plotRight - pillHalf + 10);

  const handleRowKeyDown = (event: KeyboardEvent<SVGGElement>, order: number) => {
    const moveFocus = (nextOrder: number) => {
      onSelectStep(nextOrder);
      const sibling = event.currentTarget.parentElement?.children.item(nextOrder - 1);
      if (sibling instanceof SVGElement) {
        sibling.focus();
      }
    };

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectStep(order);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      moveFocus(Math.min(KAFKA_EVENTS.length, order + 1));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocus(Math.max(1, order - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveFocus(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      moveFocus(KAFKA_EVENTS.length);
    }
  };

  const labelFontSize = narrow ? 11 : 12;
  const tickFontSize = narrow ? 10.5 : 11.5;

  return (
    <svg
      className={styles.svg}
      viewBox={`0 0 ${width} ${height}`}
      role="group"
      aria-label={ariaLabel ?? copy.ariaLabel}
    >
      <defs>
        <pattern id={hatchId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--lab-grace-hatch)" strokeWidth="2" />
        </pattern>
      </defs>

      {/* Window [10:00, 10:05) region */}
      <rect
        x={winX}
        y={plotTop}
        width={winEndX - winX}
        height={plotBottom - plotTop}
        fill="var(--lab-window-fill)"
      />

      {/* Grace [10:05, 10:07] region */}
      <rect
        x={winEndX}
        y={plotTop}
        width={closeX - winEndX}
        height={plotBottom - plotTop}
        fill="var(--lab-grace-fill)"
      />
      <rect
        x={winEndX}
        y={plotTop}
        width={closeX - winEndX}
        height={plotBottom - plotTop}
        fill={`url(#${hatchId})`}
      />

      {/* Region labels above plot */}
      <text
        x={(winX + winEndX) / 2}
        y={regionLabelY}
        textAnchor="middle"
        className={styles.svgRegionPrimary}
        fontSize={narrow ? 10.5 : 11.5}
      >
        {copy.windowTag}
      </text>
      <text
        x={(winEndX + closeX) / 2}
        y={regionLabelY}
        textAnchor="middle"
        className={styles.svgRegionGrace}
        fontSize={narrow ? 10.5 : 11.5}
      >
        {copy.graceTag}
      </text>

      {/* Subtle minute gridlines */}
      {ALL_MINUTES.map((min) => {
        if (min === WINDOW_END_MIN || min === WINDOW_CLOSE_MIN) return null;
        const x = scaleX(min);
        return (
          <line
            key={`grid-${min}`}
            x1={x}
            y1={plotTop}
            x2={x}
            y2={plotBottom}
            stroke="var(--color-outline-variant)"
            strokeWidth="1"
            strokeOpacity={min === AXIS_MIN || min === AXIS_MAX ? '0.9' : '0.55'}
          />
        );
      })}

      {/* Window end (10:05) and grace close (10:07) vertical boundaries */}
      <line
        x1={winEndX}
        y1={plotTop}
        x2={winEndX}
        y2={axisY}
        stroke="var(--lab-window-stroke)"
        strokeWidth="1.5"
      />
      <line
        x1={closeX}
        y1={plotTop}
        x2={closeX}
        y2={axisY}
        stroke="var(--lab-grace-stroke)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Interactive live stream-time cursor */}
      <g aria-hidden="true">
        <line
          x1={activeStreamX}
          y1={narrow ? 46 : 50}
          x2={activeStreamX}
          y2={axisY}
          stroke="var(--color-on-surface)"
          strokeWidth="1.75"
        />
        <rect
          x={clampedPillCenter - pillHalf}
          y={narrow ? 24 : 26}
          width={pillWidth}
          height={narrow ? 22 : 24}
          rx="4"
          fill="var(--color-inverse-surface)"
        />
        <text
          x={clampedPillCenter}
          y={narrow ? 35 : 38}
          textAnchor="middle"
          dominantBaseline="central"
          className={styles.svgStreamPillText}
          fontSize={narrow ? 10.5 : 11.5}
        >
          {`${copy.streamTimeShort} ${activeEvent.streamTimeLabel}`}
        </text>
      </g>

      {/* Five interactive arrival rows */}
      <g>
        {KAFKA_EVENTS.map((ev, index) => {
          const y = rowY(index);
          const dotX = scaleX(ev.eventMin);
          const streamX = scaleX(ev.streamTimeMin);
          const isActive = ev.order === activeStep;
          const isFuture = ev.order > activeStep;
          const dotStyle = getDotStyle(ev, revealed, isFuture, isActive);

          // Place out-of-order labels on the left so lag connectors to stream time stay unobstructed.
          const labelOnLeft = ev.isOutOfOrder;
          const labelOffset = isActive ? 14 : 12;
          const labelX = labelOnLeft ? dotX - labelOffset : dotX + labelOffset;
          const pillW = narrow ? 38 : 44;
          const pillH = narrow ? 16 : 18;
          const pillX = labelOnLeft ? labelX - pillW + 3 : labelX - 3;

          const showLagLine = isActive && ev.isOutOfOrder;

          const lagStroke =
            revealed && isDroppedOutcome(ev.outcome)
              ? 'var(--color-error)'
              : revealed && isAcceptedOutcome(ev.outcome)
                ? 'var(--color-primary)'
                : 'var(--color-on-surface)';

          return (
            <g
              key={ev.order}
              className={styles.svgInteractiveRow}
              role="button"
              tabIndex={0}
              aria-pressed={isActive}
              aria-label={copy.rowAria(ev.order, ev.timestamp, ev.streamTimeLabel)}
              onClick={() => onSelectStep(ev.order)}
              onKeyDown={(e) => handleRowKeyDown(e, ev.order)}
            >
              {/* Full-row hit target */}
              <rect x={0} y={y - rowGap / 2} width={width} height={rowGap} fill="transparent" />

              {/* Active row highlight band */}
              {isActive && (
                <rect
                  x={plotLeft}
                  y={y - rowGap * 0.44}
                  width={plotRight - plotLeft}
                  height={rowGap * 0.88}
                  rx="4"
                  fill="var(--lab-active-row)"
                />
              )}

              {/* Row guide line */}
              <line
                x1={plotLeft}
                y1={y}
                x2={plotRight}
                y2={y}
                stroke="var(--color-outline-variant)"
                strokeWidth="1"
                strokeOpacity={isFuture ? '0.45' : '0.85'}
              />

              {/* Arrival order index (#1..#5) */}
              <text
                x={narrow ? 10 : 14}
                y={y}
                textAnchor="start"
                dominantBaseline="central"
                className={isActive ? styles.svgOrderActive : styles.svgOrder}
                fontSize={labelFontSize}
                opacity={isFuture ? 0.45 : 1}
              >
                {`#${ev.order}`}
              </text>

              {/* Out-of-order lag connector to stream time */}
              {showLagLine && (
                <line
                  x1={dotX + 8}
                  y1={y}
                  x2={streamX - 4}
                  y2={y}
                  stroke={lagStroke}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              )}

              {/* Surface-matched backdrop behind timestamp so vertical lines stay legible */}
              <rect
                x={pillX}
                y={y - pillH / 2}
                width={pillW}
                height={pillH}
                rx="3"
                fill="var(--lab-canvas)"
                fillOpacity={isActive ? 0.96 : 0.88}
              />

              {/* Timestamp text */}
              <text
                x={labelX}
                y={y}
                textAnchor={labelOnLeft ? 'end' : 'start'}
                dominantBaseline="central"
                className={isActive ? styles.svgEventLabelActive : styles.svgEventLabel}
                fontSize={labelFontSize}
                opacity={isFuture ? 0.45 : 1}
              >
                {ev.timestamp}
              </text>

              {/* Active outer halo */}
              {isActive && (
                <circle
                  cx={dotX}
                  cy={y}
                  r="11"
                  fill="none"
                  stroke={revealed && isDroppedOutcome(ev.outcome) ? 'var(--color-error)' : 'var(--color-primary)'}
                  strokeOpacity="0.35"
                  strokeWidth="2"
                />
              )}

              {/* Event dot */}
              <circle
                cx={dotX}
                cy={y}
                r={isActive ? 6.5 : 5.5}
                fill={dotStyle.fill}
                stroke={dotStyle.stroke}
                strokeWidth={dotStyle.strokeWidth}
                opacity={isFuture ? 0.45 : 1}
              />

              {/* Dropped cross glyph for accessibility */}
              {dotStyle.cross && !isFuture && (
                <g stroke="var(--color-error)" strokeWidth="1.75" strokeLinecap="round">
                  <line x1={dotX - 2.6} y1={y - 2.6} x2={dotX + 2.6} y2={y + 2.6} />
                  <line x1={dotX + 2.6} y1={y - 2.6} x2={dotX - 2.6} y2={y + 2.6} />
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* Bottom vector time axis */}
      <line x1={plotLeft} y1={axisY} x2={plotRight} y2={axisY} stroke="var(--color-outline)" strokeWidth="1.25" />

      {ALL_MINUTES.map((min) => {
        const x = scaleX(min);
        const showLabel = !narrow || COMPACT_TICKS.has(min);
        const isBoundary = min === WINDOW_END_MIN || min === WINDOW_CLOSE_MIN;
        return (
          <g key={`axis-tick-${min}`}>
            <line
              x1={x}
              y1={axisY}
              x2={x}
              y2={showLabel ? axisY + 6 : axisY + 4}
              stroke={isBoundary ? 'var(--color-on-surface)' : 'var(--color-outline)'}
              strokeWidth={isBoundary ? '1.5' : '1'}
            />
            {showLabel && (
              <text
                x={x}
                y={tickLabelY}
                textAnchor={min === AXIS_MAX && narrow ? 'end' : 'middle'}
                className={isBoundary ? styles.svgTickStrong : styles.svgTick}
                fontSize={tickFontSize}
              >
                {formatTime(min)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
