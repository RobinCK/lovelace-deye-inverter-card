import {
  html,
  nothing,
  svg,
  type ReactiveController,
  type ReactiveControllerHost,
  type SVGTemplateResult,
  type TemplateResult,
} from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { nearestDefinedIndex, type Series } from '../data/history';
import { formatClock, formatWeekday, type FormatLocale } from '../utils/format';
import { MS_PER_HOUR } from '../utils/time';

export interface CrosshairPoint {
  readonly x: number;
  readonly y: number;
}

export interface CrosshairAxes {
  readonly baseY: number;
  readonly axisX: number;
}

export interface HoverHit {
  readonly index: number;
  readonly point: CrosshairPoint;
}

export interface TipRow {
  readonly label: string;
  readonly value: string;
  readonly color: string;
}

const TIP_FLIP_RATIO = 0.6;
const TIP_GAP_PX = 10;

export class ChartHoverController implements ReactiveController {
  ratio: number | undefined;

  private readonly host: ReactiveControllerHost;

  constructor(host: ReactiveControllerHost) {
    this.host = host;
    host.addController(this);
  }

  readonly move = (event: PointerEvent): void => {
    this.update(pointerRatio(event));
  };

  readonly leave = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') {
      this.update(undefined);
    }
  };

  hostDisconnected(): void {
    this.ratio = undefined;
  }

  reset(): void {
    this.update(undefined);
  }

  private update(ratio: number | undefined): void {
    if (ratio === this.ratio) {
      return;
    }

    this.ratio = ratio;
    this.host.requestUpdate();
  }
}

export function pointerRatio(event: PointerEvent): number | undefined {
  const target = event.currentTarget;

  if (!(target instanceof Element)) {
    return undefined;
  }

  const rect = target.getBoundingClientRect();

  if (rect.width === 0) {
    return undefined;
  }

  return Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
}

export function hoverHit(
  series: Series,
  ratio: number | undefined,
  width: number,
  toY: (value: number) => number,
): HoverHit | undefined {
  if (ratio === undefined) {
    return undefined;
  }

  const index = nearestDefinedIndex(series, ratio);
  const value = index === undefined ? undefined : series[index];

  if (index === undefined || value === undefined) {
    return undefined;
  }

  return { index, point: { x: (index / series.length) * width, y: toY(value) } };
}

export function crosshair(
  point: CrosshairPoint,
  axes: CrosshairAxes,
  color: string,
): SVGTemplateResult {
  return svg`<g class="crosshair">
    <line x1=${point.x} y1=${axes.baseY} x2=${point.x} y2=${point.y}></line>
    <line x1=${axes.axisX} y1=${point.y} x2=${point.x} y2=${point.y}></line>
    <circle cx=${point.x} cy=${point.y} r="4" style=${`fill: ${color}`}></circle>
  </g>`;
}

export function chartTip(
  ratio: number,
  time: string,
  rows: readonly TipRow[],
): TemplateResult | typeof nothing {
  if (rows.length === 0) {
    return nothing;
  }

  const anchor = `${(ratio * 100).toFixed(2)}%`;
  const isFlipped = ratio > TIP_FLIP_RATIO;

  return html`<div
    class="chart-tip"
    style=${styleMap({
      left: `calc(${anchor} ${isFlipped ? '-' : '+'} ${TIP_GAP_PX}px)`,
      transform: isFlipped ? 'translateX(-100%)' : 'none',
    })}
  >
    <span class="chart-tip-time">${time}</span>
    ${rows.map(
      (row) =>
        html`<span class="chart-tip-row"
          ><span class="chart-tip-dot" style=${styleMap({ background: row.color })}></span
          ><span class="chart-tip-label">${row.label}</span
          ><span class="chart-tip-value">${row.value}</span></span
        >`,
    )}
  </div>`;
}

export function tipTime(time: number, isMultiDay: boolean, locale: FormatLocale): string {
  if (!isMultiDay) {
    return formatClock(time, locale);
  }

  const hour = Math.round(time / MS_PER_HOUR) * MS_PER_HOUR;

  return `${formatWeekday(hour, locale)} ${formatClock(hour, locale)}`;
}
