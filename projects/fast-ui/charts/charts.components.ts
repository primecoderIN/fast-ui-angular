import { ChangeDetectionStrategy, Component, computed, inject, input, signal, booleanAttribute } from "@angular/core";
import { cn, FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { clampGaugeValue, gaugeBandColor, gaugeFraction, type GaugeBand } from "./gauge-math";
import { sparklineAreaPath, sparklinePath } from "./sparkline-path";

/** One row of a chart's data: the x value and a number for each series, by key. `null` produces a gap. */
export type ChartDatum = Readonly<Record<string, unknown>>;

export interface ChartSeries {
  key: string;
  label: string;
  color?: string | undefined;
}

export interface DonutSlice {
  id?: string | undefined;
  label: string;
  value: number;
  color?: string | undefined;
}

export const DEFAULT_CHART_COLORS = [
  "var(--fast-chart-1)",
  "var(--fast-chart-2)",
  "var(--fast-chart-3)",
  "var(--fast-chart-4)",
  "var(--fast-chart-5)",
] as const;

const SERIES_DASHES = [undefined, "8 4", "2 3", "8 3 2 3", "8 3 2 3 2 3"] as const;

const seriesColor = (series: ChartSeries, index: number): string =>
  series.color ?? DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]!;

const seriesDash = (index: number): string | null => SERIES_DASHES[index % SERIES_DASHES.length] ?? null;

const niceStep = (range: number, ticks = 4): number => {
  if (range <= 0 || !Number.isFinite(range)) return 25;
  const rough = range / ticks;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  const mult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 3 ? 3 : norm <= 5 ? 5 : 10;
  return mult * mag;
};

const niceDomain = (rawMin: number, rawMax: number): { min: number; max: number; step: number } => {
  const lo = Math.min(0, rawMin);
  const hi = Math.max(0, rawMax);
  if (lo === 0 && hi === 0) return { min: 0, max: 100, step: 25 };
  const step = niceStep(hi - lo, 4);
  const min = lo < 0 ? Math.floor(lo / step) * step : 0;
  const max = hi > 0 ? Math.ceil(hi / step) * step : 0;
  return { min, max: max === min ? min + step * 4 : max, step };
};

const numValOrNull = (row: ChartDatum, key: string): number | null => {
  const raw = row[key];
  if (raw === null || raw === undefined || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const roundTickValue = (value: number, span: number): number => {
  const absSpan = Math.abs(span);
  const decimals = absSpan > 0 && absSpan < 1 ? Math.min(6, Math.max(2, Math.ceil(-Math.log10(absSpan)) + 1)) : 2;
  const scale = Math.pow(10, decimals);
  return Math.round(value * scale) / scale;
};

const reverseAreaBottomPath = (bottomPts: readonly Pt[], curve: "linear" | "monotone" | "step"): string => {
  if (bottomPts.length === 0) return "";
  if (curve === "monotone") {
    return monotoneSegment(bottomPts).replace(/^M/, "L");
  }
  if (curve === "step") {
    return bottomPts
      .map((p, i) => (i === 0 ? `L${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `V${p.y.toFixed(1)} H${p.x.toFixed(1)}`))
      .join(" ");
  }
  return bottomPts.map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
};

interface Pt {
  x: number;
  y: number;
}

/** Builds a smooth monotone cubic spline SVG path segment (Fritsch–Carlson tangents). */
const monotoneSegment = (pts: readonly Pt[]): string => {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)} L${pts[1]!.x.toFixed(1)} ${pts[1]!.y.toFixed(1)}`;
  }
  const n = pts.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dxi = pts[i + 1]!.x - pts[i]!.x || 1;
    const dyi = pts[i + 1]!.y - pts[i]!.y;
    dx.push(dxi);
    dy.push(dyi);
    slope.push(dyi / dxi);
  }
  const m: number[] = [slope[0]!];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1]! * slope[i]! <= 0) m.push(0);
    else m.push((slope[i - 1]! + slope[i]!) / 2);
  }
  m.push(slope[n - 2]!);
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i]! / slope[i]!;
      const b = m[i + 1]! / slope[i]!;
      const h = Math.hypot(a, b);
      if (h > 3) {
        const t = 3 / h;
        m[i] = t * a * slope[i]!;
        m[i + 1] = t * b * slope[i]!;
      }
    }
  }
  let d = `M${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i]!;
    const p1 = pts[i + 1]!;
    const step = dx[i]! / 3;
    const c1x = p0.x + step;
    const c1y = p0.y + m[i]! * step;
    const c2x = p1.x - step;
    const c2y = p1.y - m[i + 1]! * step;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
};

const segmentPath = (pts: readonly Pt[], curve: "linear" | "monotone" | "step"): string => {
  if (pts.length === 0) return "";
  if (curve === "monotone") return monotoneSegment(pts);
  if (curve === "step") {
    return pts
      .map((p, i) => (i === 0 ? `M${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `H${p.x.toFixed(1)} V${p.y.toFixed(1)}`))
      .join(" ");
  }
  return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
};

const splitNullSegments = (pts: readonly (Pt | null)[]): Pt[][] => {
  const segs: Pt[][] = [];
  let cur: Pt[] = [];
  for (const pt of pts) {
    if (pt === null) {
      if (cur.length > 0) {
        segs.push(cur);
        cur = [];
      }
    } else {
      cur.push(pt);
    }
  }
  if (cur.length > 0) segs.push(cur);
  return segs;
};

const topRoundedBarPath = (x: number, y: number, w: number, h: number, r: number): string => {
  if (h <= 0 || w <= 0) return "";
  const rad = Math.min(r, w / 2, h);
  if (rad <= 0) return `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
  return `M${x} ${y + h} V${y + rad} Q${x} ${y} ${x + rad} ${y} H${x + w - rad} Q${x + w} ${y} ${x + w} ${y + rad} V${y + h} Z`;
};

/**
 * Pure SVG multi-series line chart reading `--fast-chart-*` tokens with linear/monotone/step curves,
 * null-gap handling, negative value domains, full-column hover tooltips, LTR plot isolation,
 * and an accessible `sr-only` data table.
 */
@Component({
  selector: "fast-line-chart",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="group"
      [attr.aria-label]="resolvedAriaLabel()"
      [attr.class]="cn('flex w-full min-w-0 flex-col gap-3', className())"
    >
      @if (title()) {
        <div class="text-body-sm font-semibold text-fg">{{ title() }}</div>
      }
      <div dir="ltr" aria-hidden="true" class="relative w-full min-w-0" [style.height.px]="height()">
        <svg [attr.viewBox]="'0 0 600 ' + height()" class="size-full overflow-visible">
          @for (y of yTicks(); track $index) {
            @if (gridVisible()) {
              <line
                x1="48"
                [attr.y1]="y.pos"
                x2="588"
                [attr.y2]="y.pos"
                stroke="var(--fast-chart-grid)"
                stroke-width="1"
              />
            }
            <text x="42" [attr.y]="y.pos + 4" text-anchor="end" fill="var(--fast-chart-axis)" font-size="11">
              {{ y.label }}
            </text>
          }
          <line
            x1="48"
            [attr.y1]="baselineY()"
            x2="588"
            [attr.y2]="baselineY()"
            stroke="var(--fast-chart-grid)"
            stroke-width="1"
          />

          @for (s of paths(); track s.key) {
            @if (s.line) {
              <path
                [attr.d]="s.line"
                fill="none"
                [attr.stroke]="s.color"
                [attr.stroke-dasharray]="s.dash"
                stroke-width="2"
                stroke-linejoin="round"
                stroke-linecap="round"
              />
            }
            @for (pt of s.points; track $index) {
              @if (pt && (showDots() || hoveredIndex() === $index)) {
                <circle
                  [attr.cx]="pt.x"
                  [attr.cy]="pt.y"
                  [attr.r]="hoveredIndex() === $index ? 4 : 3"
                  [attr.fill]="s.color"
                  [attr.stroke]="hoveredIndex() === $index ? 'var(--fast-surface)' : 'none'"
                  [attr.stroke-width]="hoveredIndex() === $index ? 2 : 0"
                  class="pointer-events-none"
                />
              }
            }
          }

          @if (hoveredIndex() !== null && xTicks()[hoveredIndex()!]) {
            <line
              [attr.x1]="xTicks()[hoveredIndex()!]!.x"
              y1="14"
              [attr.x2]="xTicks()[hoveredIndex()!]!.x"
              [attr.y2]="height() - 24"
              stroke="var(--fast-chart-axis)"
              stroke-dasharray="3 3"
              stroke-width="1"
              class="pointer-events-none"
            />
          }

          @for (band of hoverBands(); track $index) {
            <rect
              [attr.x]="band.x"
              y="10"
              [attr.width]="band.w"
              [attr.height]="Math.max(40, height() - 30)"
              fill="transparent"
              (mouseenter)="hoveredIndex.set($index)"
              (mouseleave)="hoveredIndex.set(null)"
            />
          }

          @for (tick of xTicks(); track $index) {
            <text
              [attr.x]="tick.x"
              [attr.y]="height() - 6"
              text-anchor="middle"
              fill="var(--fast-chart-axis)"
              font-size="11"
            >
              {{ tick.label }}
            </text>
          }
        </svg>

        @if (hoveredRow()) {
          <div
            [attr.dir]="theme.direction()"
            [style.left.%]="hoveredRow()!.leftPct"
            [style.transform]="hoveredRow()!.flip ? 'translateX(-100%)' : 'translateX(8px)'"
            class="pointer-events-none absolute top-2 z-10 box-border min-w-32 rounded-md border border-line bg-surface px-3 py-2 text-caption text-fg shadow-md"
          >
            <p class="m-0 mb-1 font-semibold">{{ hoveredRow()!.label }}</p>
            @for (item of hoveredRow()!.values; track item.key) {
              <p class="m-0 flex items-center gap-2">
                <span class="size-2 shrink-0 rounded-full" [style.backgroundColor]="item.color"></span>
                <span class="flex-1 text-fg-secondary">{{ item.label }}</span>
                <span class="font-medium tabular-nums">{{ item.display }}</span>
              </p>
            }
          </div>
        }
      </div>

      @if (legendVisible() && series().length > 0) {
        <ul aria-hidden="true" class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-caption text-fg-secondary">
          @for (s of series(); track s.key; let i = $index) {
            <li class="inline-flex items-center gap-1.5">
              <svg width="24" height="8" viewBox="0 0 24 8" class="shrink-0">
                <line
                  x1="0"
                  y1="4"
                  x2="24"
                  y2="4"
                  [attr.stroke]="colorOf(s, i)"
                  stroke-width="2"
                  [attr.stroke-dasharray]="dashOf(i)"
                />
              </svg>
              <span>{{ s.label }}</span>
            </li>
          }
        </ul>
      }

      <table class="sr-only">
        <caption>
          {{
            resolvedAriaLabel()
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ xLabel() ?? xKey() }}</th>
            @for (s of series(); track s.key) {
              <th scope="col">{{ s.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of data(); track $index) {
            <tr>
              <th scope="row">{{ formatXVal(row[xKey()]) }}</th>
              @for (s of series(); track s.key) {
                <td>{{ formatCellVal(row[s.key]) }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class FastLineChartComponent {
  protected readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly hoveredIndex = signal<number | null>(null);

  readonly data = input<readonly ChartDatum[]>([]);
  readonly xKey = input.required<string>();
  readonly xLabel = input<string | undefined>(undefined);
  readonly series = input<readonly ChartSeries[]>([]);
  readonly title = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly height = input<number>(240);
  readonly curve = input<"linear" | "monotone" | "step">("linear");
  readonly formatX = input<((value: string | number) => string) | undefined>(undefined);
  readonly formatValue = input<((value: number) => string) | undefined>(undefined);
  readonly showGrid = input(true, { transform: booleanAttribute });
  readonly showLegend = input(true, { transform: booleanAttribute });
  readonly showDots = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel() ?? this.title() ?? "Line chart");
  protected readonly gridVisible = this.showGrid;
  protected readonly legendVisible = this.showLegend;

  protected colorOf(s: ChartSeries, index: number): string {
    return seriesColor(s, index);
  }

  protected dashOf(index: number): string | null {
    return seriesDash(index);
  }

  protected formatXVal(raw: unknown): string {
    if (raw === null || raw === undefined) return "";
    const fn = this.formatX();
    if (fn && (typeof raw === "string" || typeof raw === "number")) return fn(raw);
    return String(raw);
  }

  protected formatNum(n: number): string {
    const fn = this.formatValue();
    return fn ? fn(n) : String(n);
  }

  protected formatCellVal(raw: unknown): string {
    if (raw === null || raw === undefined || raw === "") return "";
    const n = Number(raw);
    return Number.isFinite(n) ? this.formatNum(n) : "";
  }

  private readonly domain = computed(() => {
    let min = 0;
    let max = 0;
    for (const row of this.data()) {
      for (const s of this.series()) {
        const v = numValOrNull(row, s.key);
        if (v !== null) {
          min = Math.min(min, v);
          max = Math.max(max, v);
        }
      }
    }
    return niceDomain(min, max);
  });

  protected readonly baselineY = computed(() => {
    const plotH = Math.max(60, this.height() - 40);
    const { min, max } = this.domain();
    const frac = (0 - min) / (max - min);
    return 14 + plotH * (1 - Math.min(1, Math.max(0, frac)));
  });

  protected readonly yTicks = computed(() => {
    const plotH = Math.max(60, this.height() - 40);
    const { min, max } = this.domain();
    const span = max - min;
    return [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const val = roundTickValue(min + span * f, span);
      return {
        pos: 14 + plotH * (1 - f),
        label: this.formatNum(val),
      };
    });
  });

  protected readonly xTicks = computed(() => {
    const rows = this.data();
    const count = rows.length;
    if (count === 0) return [];
    return rows.map((r, i) => ({
      x: count === 1 ? 318 : 48 + (i / (count - 1)) * 540,
      label: this.formatXVal(r[this.xKey()]),
    }));
  });

  protected readonly hoverBands = computed(() => {
    const ticks = this.xTicks();
    if (ticks.length === 0) return [];
    if (ticks.length === 1) return [{ x: 48, w: 540 }];
    return ticks.map((t, i) => {
      const left = i === 0 ? 48 : (ticks[i - 1]!.x + t.x) / 2;
      const right = i === ticks.length - 1 ? 588 : (t.x + ticks[i + 1]!.x) / 2;
      return { x: left, w: Math.max(4, right - left) };
    });
  });

  protected readonly paths = computed(() => {
    const rows = this.data();
    const count = rows.length;
    const plotH = Math.max(60, this.height() - 40);
    const { min, max } = this.domain();
    const span = max - min || 1;
    const curve = this.curve();

    return this.series().map((s, si) => {
      const points: (Pt | null)[] = rows.map((r, i) => {
        const v = numValOrNull(r, s.key);
        if (v === null) return null;
        return {
          x: count <= 1 ? 318 : 48 + (i / (count - 1)) * 540,
          y: 14 + plotH * (1 - (v - min) / span),
        };
      });
      const line = splitNullSegments(points)
        .map((seg) => segmentPath(seg, curve))
        .join(" ");
      return { key: s.key, color: seriesColor(s, si), dash: seriesDash(si), points, line };
    });
  });

  protected readonly hoveredRow = computed(() => {
    const idx = this.hoveredIndex();
    if (idx === null) return null;
    const row = this.data()[idx];
    const tick = this.xTicks()[idx];
    if (!row || !tick) return null;
    const leftPct = (tick.x / 600) * 100;
    return {
      label: this.formatXVal(row[this.xKey()]),
      leftPct,
      flip: leftPct > 65,
      values: this.series().map((s, i) => {
        const v = numValOrNull(row, s.key);
        return {
          key: s.key,
          label: s.label,
          color: seriesColor(s, i),
          display: v === null ? "—" : this.formatNum(v),
        };
      }),
    };
  });
}

/**
 * Pure SVG multi-series area chart supporting `stacked` mode, smooth `monotone` (default), `linear`,
 * or `step` curves, null-gap handling, dynamic column hover bands, and an accessible `sr-only` table.
 */
@Component({
  selector: "fast-area-chart",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="group"
      [attr.aria-label]="resolvedAriaLabel()"
      [attr.class]="cn('flex w-full min-w-0 flex-col gap-3', className())"
    >
      @if (title()) {
        <div class="text-body-sm font-semibold text-fg">{{ title() }}</div>
      }
      <div dir="ltr" aria-hidden="true" class="relative w-full min-w-0" [style.height.px]="height()">
        <svg [attr.viewBox]="'0 0 600 ' + height()" class="size-full overflow-visible">
          @for (y of yTicks(); track $index) {
            @if (gridVisible()) {
              <line
                x1="48"
                [attr.y1]="y.pos"
                x2="588"
                [attr.y2]="y.pos"
                stroke="var(--fast-chart-grid)"
                stroke-width="1"
              />
            }
            <text x="42" [attr.y]="y.pos + 4" text-anchor="end" fill="var(--fast-chart-axis)" font-size="11">
              {{ y.label }}
            </text>
          }
          <line
            x1="48"
            [attr.y1]="baselineY()"
            x2="588"
            [attr.y2]="baselineY()"
            stroke="var(--fast-chart-grid)"
            stroke-width="1"
          />

          @for (s of paths(); track s.key) {
            @if (s.area) {
              <path [attr.d]="s.area" [attr.fill]="s.color" fill-opacity="0.18" />
            }
            @if (s.line) {
              <path
                [attr.d]="s.line"
                fill="none"
                [attr.stroke]="s.color"
                [attr.stroke-dasharray]="s.dash"
                stroke-width="2"
                stroke-linejoin="round"
                stroke-linecap="round"
              />
            }
            @for (pt of s.points; track $index) {
              @if (pt && hoveredIndex() === $index) {
                <circle
                  [attr.cx]="pt.x"
                  [attr.cy]="pt.y"
                  r="4"
                  [attr.fill]="s.color"
                  stroke="var(--fast-surface)"
                  stroke-width="2"
                  class="pointer-events-none"
                />
              }
            }
          }

          @if (hoveredIndex() !== null && xTicks()[hoveredIndex()!]) {
            <line
              [attr.x1]="xTicks()[hoveredIndex()!]!.x"
              y1="14"
              [attr.x2]="xTicks()[hoveredIndex()!]!.x"
              [attr.y2]="height() - 24"
              stroke="var(--fast-chart-axis)"
              stroke-dasharray="3 3"
              stroke-width="1"
              class="pointer-events-none"
            />
          }

          @for (band of hoverBands(); track $index) {
            <rect
              [attr.x]="band.x"
              y="10"
              [attr.width]="band.w"
              [attr.height]="Math.max(40, height() - 30)"
              fill="transparent"
              (mouseenter)="hoveredIndex.set($index)"
              (mouseleave)="hoveredIndex.set(null)"
            />
          }

          @for (tick of xTicks(); track $index) {
            <text
              [attr.x]="tick.x"
              [attr.y]="height() - 6"
              text-anchor="middle"
              fill="var(--fast-chart-axis)"
              font-size="11"
            >
              {{ tick.label }}
            </text>
          }
        </svg>

        @if (hoveredRow()) {
          <div
            [attr.dir]="theme.direction()"
            [style.left.%]="hoveredRow()!.leftPct"
            [style.transform]="hoveredRow()!.flip ? 'translateX(-100%)' : 'translateX(8px)'"
            class="pointer-events-none absolute top-2 z-10 box-border min-w-32 rounded-md border border-line bg-surface px-3 py-2 text-caption text-fg shadow-md"
          >
            <p class="m-0 mb-1 font-semibold">{{ hoveredRow()!.label }}</p>
            @for (item of hoveredRow()!.values; track item.key) {
              <p class="m-0 flex items-center gap-2">
                <span class="size-2 shrink-0 rounded-full" [style.backgroundColor]="item.color"></span>
                <span class="flex-1 text-fg-secondary">{{ item.label }}</span>
                <span class="font-medium tabular-nums">{{ item.display }}</span>
              </p>
            }
          </div>
        }
      </div>

      @if (legendVisible() && series().length > 0) {
        <ul aria-hidden="true" class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-caption text-fg-secondary">
          @for (s of series(); track s.key; let i = $index) {
            <li class="inline-flex items-center gap-1.5">
              <svg width="24" height="8" viewBox="0 0 24 8" class="shrink-0">
                <line
                  x1="0"
                  y1="4"
                  x2="24"
                  y2="4"
                  [attr.stroke]="colorOf(s, i)"
                  stroke-width="2"
                  [attr.stroke-dasharray]="dashOf(i)"
                />
              </svg>
              <span>{{ s.label }}</span>
            </li>
          }
        </ul>
      }

      <table class="sr-only">
        <caption>
          {{
            resolvedAriaLabel()
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ xLabel() ?? xKey() }}</th>
            @for (s of series(); track s.key) {
              <th scope="col">{{ s.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of data(); track $index) {
            <tr>
              <th scope="row">{{ formatXVal(row[xKey()]) }}</th>
              @for (s of series(); track s.key) {
                <td>{{ formatCellVal(row[s.key]) }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class FastAreaChartComponent {
  protected readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly hoveredIndex = signal<number | null>(null);

  readonly data = input<readonly ChartDatum[]>([]);
  readonly xKey = input.required<string>();
  readonly xLabel = input<string | undefined>(undefined);
  readonly series = input<readonly ChartSeries[]>([]);
  readonly stacked = input(false, { transform: booleanAttribute });
  readonly curve = input<"linear" | "monotone" | "step">("monotone");
  readonly title = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly height = input<number>(240);
  readonly formatX = input<((value: string | number) => string) | undefined>(undefined);
  readonly formatValue = input<((value: number) => string) | undefined>(undefined);
  readonly showGrid = input(true, { transform: booleanAttribute });
  readonly showLegend = input(true, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel() ?? this.title() ?? "Area chart");
  protected readonly gridVisible = this.showGrid;
  protected readonly legendVisible = this.showLegend;

  protected colorOf(s: ChartSeries, index: number): string {
    return seriesColor(s, index);
  }

  protected dashOf(index: number): string | null {
    return seriesDash(index);
  }

  protected formatXVal(raw: unknown): string {
    if (raw === null || raw === undefined) return "";
    const fn = this.formatX();
    if (fn && (typeof raw === "string" || typeof raw === "number")) return fn(raw);
    return String(raw);
  }

  protected formatNum(n: number): string {
    const fn = this.formatValue();
    return fn ? fn(n) : String(n);
  }

  protected formatCellVal(raw: unknown): string {
    if (raw === null || raw === undefined || raw === "") return "";
    const n = Number(raw);
    return Number.isFinite(n) ? this.formatNum(n) : "";
  }

  private readonly domain = computed(() => {
    let min = 0;
    let max = 0;
    for (const row of this.data()) {
      if (this.stacked()) {
        let sum = 0;
        for (const s of this.series()) sum += Math.max(0, numValOrNull(row, s.key) ?? 0);
        max = Math.max(max, sum);
      } else {
        for (const s of this.series()) {
          const v = numValOrNull(row, s.key);
          if (v !== null) {
            min = Math.min(min, v);
            max = Math.max(max, v);
          }
        }
      }
    }
    return niceDomain(min, max);
  });

  protected readonly baselineY = computed(() => {
    const plotH = Math.max(60, this.height() - 40);
    const { min, max } = this.domain();
    const frac = (0 - min) / (max - min);
    return 14 + plotH * (1 - Math.min(1, Math.max(0, frac)));
  });

  protected readonly yTicks = computed(() => {
    const plotH = Math.max(60, this.height() - 40);
    const { min, max } = this.domain();
    const span = max - min;
    return [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const val = roundTickValue(min + span * f, span);
      return {
        pos: 14 + plotH * (1 - f),
        label: this.formatNum(val),
      };
    });
  });

  protected readonly xTicks = computed(() => {
    const rows = this.data();
    const count = rows.length;
    return rows.map((r, i) => ({
      x: count <= 1 ? 318 : 48 + (i / (count - 1)) * 540,
      label: this.formatXVal(r[this.xKey()]),
    }));
  });

  protected readonly hoverBands = computed(() => {
    const ticks = this.xTicks();
    if (ticks.length === 0) return [];
    if (ticks.length === 1) return [{ x: 48, w: 540 }];
    return ticks.map((t, i) => {
      const left = i === 0 ? 48 : (ticks[i - 1]!.x + t.x) / 2;
      const right = i === ticks.length - 1 ? 588 : (t.x + ticks[i + 1]!.x) / 2;
      return { x: left, w: Math.max(4, right - left) };
    });
  });

  protected readonly paths = computed(() => {
    const rows = this.data();
    const count = rows.length;
    const plotH = Math.max(60, this.height() - 40);
    const { min, max } = this.domain();
    const span = max - min || 1;
    const baseY = this.baselineY();
    const curve = this.curve();
    const stacked = this.stacked();
    const running = rows.map(() => 0);

    return this.series().map((s, si) => {
      const prevBase = [...running];
      const points: (Pt | null)[] = rows.map((r, i) => {
        const raw = numValOrNull(r, s.key);
        if (raw === null && !stacked) return null;
        const val = stacked ? running[i]! + Math.max(0, raw ?? 0) : raw!;
        if (stacked) running[i] = val;
        return {
          x: count <= 1 ? 318 : 48 + (i / (count - 1)) * 540,
          y: 14 + plotH * (1 - (val - min) / span),
        };
      });

      const segs = splitNullSegments(points);
      const line = segs.map((seg) => segmentPath(seg, curve)).join(" ");
      const area = segs
        .map((seg) => {
          const top = segmentPath(seg, curve);
          if (!stacked) {
            const last = seg[seg.length - 1]!;
            const first = seg[0]!;
            return `${top} L${last.x.toFixed(1)} ${baseY.toFixed(1)} L${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`;
          }
          // Stacked bottom edge follows the previous running sum in reverse with matching curve geometry
          const bottomPts = rows
            .map((_, i) => ({
              x: count <= 1 ? 318 : 48 + (i / (count - 1)) * 540,
              y: 14 + plotH * (1 - (prevBase[i]! - min) / span),
            }))
            .reverse();
          const rev = reverseAreaBottomPath(bottomPts, curve);
          return `${top} ${rev} Z`;
        })
        .join(" ");

      return { key: s.key, color: seriesColor(s, si), dash: seriesDash(si), points, line, area };
    });
  });

  protected readonly hoveredRow = computed(() => {
    const idx = this.hoveredIndex();
    if (idx === null) return null;
    const row = this.data()[idx];
    const tick = this.xTicks()[idx];
    if (!row || !tick) return null;
    const leftPct = (tick.x / 600) * 100;
    return {
      label: this.formatXVal(row[this.xKey()]),
      leftPct,
      flip: leftPct > 65,
      values: this.series().map((s, i) => {
        const v = numValOrNull(row, s.key);
        return {
          key: s.key,
          label: s.label,
          color: seriesColor(s, i),
          display: v === null ? "—" : this.formatNum(v),
        };
      }),
    };
  });
}

/**
 * Pure SVG grouped or stacked bar chart with nice axis scaling, interactive column hover highlights,
 * floating tooltips, top-only grouped bar corners, and an accessible `sr-only` data table.
 */
@Component({
  selector: "fast-bar-chart",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="group"
      [attr.aria-label]="resolvedAriaLabel()"
      [attr.class]="cn('flex w-full min-w-0 flex-col gap-3', className())"
    >
      @if (title()) {
        <div class="text-body-sm font-semibold text-fg">{{ title() }}</div>
      }
      <div dir="ltr" aria-hidden="true" class="relative w-full min-w-0" [style.height.px]="height()">
        <svg [attr.viewBox]="'0 0 600 ' + height()" class="size-full overflow-visible">
          @for (y of yTicks(); track $index) {
            @if (gridVisible()) {
              <line
                x1="48"
                [attr.y1]="y.pos"
                x2="588"
                [attr.y2]="y.pos"
                stroke="var(--fast-chart-grid)"
                stroke-width="1"
              />
            }
            <text x="42" [attr.y]="y.pos + 4" text-anchor="end" fill="var(--fast-chart-axis)" font-size="11">
              {{ y.label }}
            </text>
          }
          <line
            x1="48"
            [attr.y1]="baselineY()"
            x2="588"
            [attr.y2]="baselineY()"
            stroke="var(--fast-chart-grid)"
            stroke-width="1"
          />

          @for (slot of slots(); track $index) {
            <rect
              [attr.x]="slot.x"
              y="14"
              [attr.width]="slot.w"
              [attr.height]="Math.max(40, height() - 38)"
              [attr.fill]="hoveredIndex() === $index ? 'var(--fast-chart-grid)' : 'transparent'"
              fill-opacity="0.6"
              (mouseenter)="hoveredIndex.set($index)"
              (mouseleave)="hoveredIndex.set(null)"
            />
          }

          @for (bar of bars(); track bar.id) {
            <path [attr.d]="bar.d" [attr.fill]="bar.color" data-bar class="pointer-events-none" />
          }

          @for (tick of xTicks(); track $index) {
            <text
              [attr.x]="tick.x"
              [attr.y]="height() - 6"
              text-anchor="middle"
              fill="var(--fast-chart-axis)"
              font-size="11"
            >
              {{ tick.label }}
            </text>
          }
        </svg>

        @if (hoveredRow()) {
          <div
            [attr.dir]="theme.direction()"
            [style.left.%]="hoveredRow()!.leftPct"
            [style.transform]="hoveredRow()!.flip ? 'translateX(-100%)' : 'translateX(8px)'"
            class="pointer-events-none absolute top-2 z-10 box-border min-w-32 rounded-md border border-line bg-surface px-3 py-2 text-caption text-fg shadow-md"
          >
            <p class="m-0 mb-1 font-semibold">{{ hoveredRow()!.label }}</p>
            @for (item of hoveredRow()!.values; track item.key) {
              <p class="m-0 flex items-center gap-2">
                <span class="size-2 shrink-0 rounded-full" [style.backgroundColor]="item.color"></span>
                <span class="flex-1 text-fg-secondary">{{ item.label }}</span>
                <span class="font-medium tabular-nums">{{ item.display }}</span>
              </p>
            }
          </div>
        }
      </div>

      @if (legendVisible() && series().length > 0) {
        <ul aria-hidden="true" class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-caption text-fg-secondary">
          @for (s of series(); track s.key; let i = $index) {
            <li class="inline-flex items-center gap-1.5">
              <span class="size-2.5 shrink-0 rounded-full" [style.backgroundColor]="colorOf(s, i)"></span>
              <span>{{ s.label }}</span>
            </li>
          }
        </ul>
      }

      <table class="sr-only">
        <caption>
          {{
            resolvedAriaLabel()
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ xLabel() ?? xKey() }}</th>
            @for (s of series(); track s.key) {
              <th scope="col">{{ s.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of data(); track $index) {
            <tr>
              <th scope="row">{{ formatXVal(row[xKey()]) }}</th>
              @for (s of series(); track s.key) {
                <td>{{ formatCellVal(row[s.key]) }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class FastBarChartComponent {
  protected readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly hoveredIndex = signal<number | null>(null);

  readonly data = input<readonly ChartDatum[]>([]);
  readonly xKey = input.required<string>();
  readonly xLabel = input<string | undefined>(undefined);
  readonly series = input<readonly ChartSeries[]>([]);
  readonly stacked = input(false, { transform: booleanAttribute });
  readonly title = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly height = input<number>(240);
  readonly formatX = input<((value: string | number) => string) | undefined>(undefined);
  readonly formatValue = input<((value: number) => string) | undefined>(undefined);
  readonly showGrid = input(true, { transform: booleanAttribute });
  readonly showLegend = input(true, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel() ?? this.title() ?? "Bar chart");
  protected readonly gridVisible = this.showGrid;
  protected readonly legendVisible = this.showLegend;

  protected colorOf(s: ChartSeries, index: number): string {
    return seriesColor(s, index);
  }

  protected formatXVal(raw: unknown): string {
    if (raw === null || raw === undefined) return "";
    const fn = this.formatX();
    if (fn && (typeof raw === "string" || typeof raw === "number")) return fn(raw);
    return String(raw);
  }

  protected formatNum(n: number): string {
    const fn = this.formatValue();
    return fn ? fn(n) : String(n);
  }

  protected formatCellVal(raw: unknown): string {
    if (raw === null || raw === undefined || raw === "") return "";
    const n = Number(raw);
    return Number.isFinite(n) ? this.formatNum(n) : "";
  }

  private readonly domain = computed(() => {
    let max = 0;
    for (const row of this.data()) {
      if (this.stacked()) {
        const sum = this.series().reduce((acc, s) => acc + Math.max(0, numValOrNull(row, s.key) ?? 0), 0);
        max = Math.max(max, sum);
      } else {
        for (const s of this.series()) max = Math.max(max, numValOrNull(row, s.key) ?? 0);
      }
    }
    return niceDomain(0, max);
  });

  protected readonly baselineY = computed(() => 14 + Math.max(60, this.height() - 40));

  protected readonly yTicks = computed(() => {
    const plotH = Math.max(60, this.height() - 40);
    const { min, max } = this.domain();
    const span = max - min;
    return [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const val = roundTickValue(min + span * f, span);
      return {
        pos: 14 + plotH * (1 - f),
        label: this.formatNum(val),
      };
    });
  });

  protected readonly slots = computed(() => {
    const rows = this.data();
    const count = Math.max(1, rows.length);
    const slotW = 540 / count;
    return rows.map((_, i) => ({ x: 48 + slotW * i, w: slotW }));
  });

  protected readonly xTicks = computed(() => {
    const rows = this.data();
    const count = Math.max(1, rows.length);
    const slotW = 540 / count;
    return rows.map((r, i) => ({ x: 48 + slotW * i + slotW / 2, label: this.formatXVal(r[this.xKey()]) }));
  });

  protected readonly bars = computed(() => {
    const rows = this.data();
    const ser = this.series();
    const count = Math.max(1, rows.length);
    const slotW = 540 / count;
    const plotH = Math.max(60, this.height() - 40);
    const baseY = 14 + plotH;
    const max = this.domain().max || 1;
    const out: { id: string; d: string; color: string }[] = [];

    rows.forEach((row, ri) => {
      const slotStart = 48 + slotW * ri;
      if (this.stacked()) {
        let runningH = 0;
        const barW = Math.max(6, Math.min(40, slotW * 0.6));
        const x = slotStart + (slotW - barW) / 2;
        ser.forEach((s, si) => {
          const val = Math.max(0, numValOrNull(row, s.key) ?? 0);
          const h = (val / max) * plotH;
          runningH += h;
          out.push({
            id: `${ri}-${si}`,
            d: topRoundedBarPath(x, baseY - runningH, barW, h, 0),
            color: seriesColor(s, si),
          });
        });
      } else {
        const groupW = Math.min(slotW * 0.75, ser.length * 42);
        const barW = Math.min(40, Math.max(4, groupW / Math.max(1, ser.length) - 2));
        const actualGroupW = ser.length * barW + Math.max(0, ser.length - 1) * 2;
        const groupStart = slotStart + (slotW - actualGroupW) / 2;
        ser.forEach((s, si) => {
          const val = Math.max(0, numValOrNull(row, s.key) ?? 0);
          const h = (val / max) * plotH;
          out.push({
            id: `${ri}-${si}`,
            d: topRoundedBarPath(groupStart + si * (barW + 2), baseY - h, barW, h, 4),
            color: seriesColor(s, si),
          });
        });
      }
    });
    return out;
  });

  protected readonly hoveredRow = computed(() => {
    const idx = this.hoveredIndex();
    if (idx === null) return null;
    const row = this.data()[idx];
    const tick = this.xTicks()[idx];
    if (!row || !tick) return null;
    const leftPct = (tick.x / 600) * 100;
    return {
      label: this.formatXVal(row[this.xKey()]),
      leftPct,
      flip: leftPct > 65,
      values: this.series().map((s, i) => {
        const v = numValOrNull(row, s.key);
        return {
          key: s.key,
          label: s.label,
          color: seriesColor(s, i),
          display: v === null ? "—" : this.formatNum(v),
        };
      }),
    };
  });
}

const donutArcPath = (
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string => {
  const sweep = endAngle - startAngle;
  if (sweep <= 0) return "";
  // Full 360° ring uses two half-arcs so SVG doesn't collapse start==end.
  const clampedSweep = Math.min(sweep, Math.PI * 2 - 0.0001);
  const a1 = startAngle;
  const a2 = startAngle + clampedSweep;
  const largeArc = clampedSweep > Math.PI ? 1 : 0;

  const ox1 = cx + outerR * Math.cos(a1);
  const oy1 = cy + outerR * Math.sin(a1);
  const ox2 = cx + outerR * Math.cos(a2);
  const oy2 = cy + outerR * Math.sin(a2);
  const ix2 = cx + innerR * Math.cos(a2);
  const iy2 = cy + innerR * Math.sin(a2);
  const ix1 = cx + innerR * Math.cos(a1);
  const iy1 = cy + innerR * Math.sin(a1);

  return `M${ox1.toFixed(2)} ${oy1.toFixed(2)} A${outerR} ${outerR} 0 ${largeArc} 1 ${ox2.toFixed(2)} ${oy2.toFixed(2)} L${ix2.toFixed(2)} ${iy2.toFixed(2)} A${innerR} ${innerR} 0 ${largeArc} 0 ${ix1.toFixed(2)} ${iy1.toFixed(2)} Z`;
};

/**
 * Pure SVG donut ring chart with interactive slice hover highlight & tooltip, crisp surface slice gaps,
 * center KPI slot (`centerValue`/`centerLabel` or projected `<ng-content />`), legend, and accessible `sr-only` table.
 */
@Component({
  selector: "fast-donut-chart",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="group"
      [attr.aria-label]="resolvedAriaLabel()"
      [attr.class]="cn('flex w-full min-w-0 flex-col items-center gap-3', className())"
    >
      @if (title()) {
        <div class="text-body-sm font-semibold text-fg">{{ title() }}</div>
      }
      <div
        dir="ltr"
        aria-hidden="true"
        class="relative inline-flex items-center justify-center"
        [style.width.px]="size()"
        [style.height.px]="size()"
      >
        @if (segments().length > 0) {
          <svg
            [attr.width]="size()"
            [attr.height]="size()"
            [attr.viewBox]="'0 0 ' + size() + ' ' + size()"
            class="block overflow-visible"
          >
            @for (seg of segments(); track seg.id) {
              <path
                [attr.d]="seg.d"
                [attr.fill]="seg.color"
                stroke="var(--fast-surface)"
                stroke-width="2"
                data-slice
                [attr.opacity]="hoveredIndex() === null || hoveredIndex() === $index ? 1 : 0.65"
                class="cursor-pointer transition-opacity duration-150 motion-reduce:transition-none"
                (mouseenter)="hoveredIndex.set($index)"
                (mouseleave)="hoveredIndex.set(null)"
              />
            }
          </svg>
        }
        <div
          [attr.dir]="theme.direction()"
          class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
        >
          @if (centerValue()) {
            <div class="text-figure text-fg tabular-nums">{{ centerValue() }}</div>
          }
          @if (centerLabel()) {
            <div class="text-caption text-fg-secondary">{{ centerLabel() }}</div>
          }
          <ng-content />
        </div>
        @if (hoveredSegment()) {
          <div
            [attr.dir]="theme.direction()"
            class="pointer-events-none absolute inset-e-0 -top-2 z-10 box-border min-w-28 rounded-md border border-line bg-surface px-3 py-1.5 text-caption text-fg shadow-md"
          >
            <p class="m-0 flex items-center gap-2">
              <span class="size-2 shrink-0 rounded-full" [style.backgroundColor]="hoveredSegment()!.color"></span>
              <span class="flex-1 text-fg-secondary">{{ hoveredSegment()!.label }}</span>
              <span class="font-medium tabular-nums">{{ hoveredSegment()!.display }}</span>
            </p>
          </div>
        }
      </div>

      @if (legendVisible() && segments().length > 0) {
        <ul
          aria-hidden="true"
          class="m-0 flex list-none flex-wrap justify-center gap-x-4 gap-y-1 p-0 text-caption text-fg-secondary"
        >
          @for (seg of segments(); track seg.id) {
            <li class="inline-flex items-center gap-1.5">
              <span class="size-2.5 shrink-0 rounded-full" [style.backgroundColor]="seg.color"></span>
              <span>{{ seg.label }}</span>
              <span class="font-medium text-fg tabular-nums">{{ seg.display }}</span>
            </li>
          }
        </ul>
      }

      <table class="sr-only">
        <caption>
          {{
            resolvedAriaLabel()
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ nameLabel() }}</th>
            <th scope="col">{{ valueLabel() }}</th>
          </tr>
        </thead>
        <tbody>
          @for (slice of resolvedSlices(); track slice.id ?? slice.label + $index) {
            <tr>
              <th scope="row">{{ slice.label }}</th>
              <td>{{ formatNum(slice.value) }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class FastDonutChartComponent {
  protected readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly hoveredIndex = signal<number | null>(null);

  readonly data = input<readonly DonutSlice[]>([]);
  readonly slices = input<readonly DonutSlice[] | undefined>(undefined);
  readonly title = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly nameLabel = input<string>("Category");
  readonly valueLabel = input<string>("Value");
  readonly formatValue = input<((value: number) => string) | undefined>(undefined);
  readonly size = input<number>(220);
  readonly thickness = input<number | undefined>(undefined);
  readonly centerLabel = input<string | undefined>(undefined);
  readonly centerValue = input<string | undefined>(undefined);
  readonly showLegend = input(true, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly resolvedSlices = computed(() => this.slices() ?? this.data());
  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel() ?? this.title() ?? "Donut chart");
  protected readonly legendVisible = this.showLegend;

  protected formatNum(v: number): string {
    const fn = this.formatValue();
    return fn ? fn(v) : String(v);
  }

  protected readonly segments = computed(() => {
    const list = this.resolvedSlices();
    const safeVal = (v: number): number => (Number.isFinite(v) && v > 0 ? v : 0);
    const total = list.reduce((sum, s) => sum + safeVal(s.value), 0);
    if (list.length === 0 || !Number.isFinite(total) || total <= 0) return [];
    const s = this.size();
    const cx = s / 2;
    const cy = s / 2;
    const outerR = s / 2 - 2;
    const innerR = this.thickness() !== undefined ? Math.max(4, outerR - this.thickness()!) : outerR * 0.62;
    let angle = -Math.PI / 2;

    return list.map((slice, i) => {
      const value = safeVal(slice.value);
      const frac = value / total;
      const sweep = frac * Math.PI * 2;
      const d = donutArcPath(cx, cy, outerR, innerR, angle, angle + sweep);
      angle += sweep;
      return {
        id: slice.id ?? `${slice.label}-${i}`,
        label: slice.label,
        value,
        display: this.formatNum(Number.isFinite(slice.value) ? slice.value : 0),
        color: slice.color ?? DEFAULT_CHART_COLORS[i % DEFAULT_CHART_COLORS.length]!,
        d,
      };
    });
  });

  protected readonly hoveredSegment = computed(() => {
    const idx = this.hoveredIndex();
    return idx !== null ? (this.segments()[idx] ?? null) : null;
  });
}

/**
 * Pure SVG semicircle gauge meter supporting threshold colour bands (`role="meter"`),
 * `aria-valuetext`, `formatValue`, `showRange`, `color`, zero-arc dot suppression, and RTL-safe text overlays.
 */
@Component({
  selector: "fast-gauge-chart",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="meter"
      [attr.aria-label]="ariaLabel() ?? label() ?? 'Gauge'"
      [attr.aria-valuemin]="safeMin()"
      [attr.aria-valuemax]="safeMax()"
      [attr.aria-valuenow]="clamped()"
      [attr.aria-valuetext]="formattedValue()"
      dir="ltr"
      [attr.class]="cn('relative inline-flex flex-col items-center', className())"
      [style.width.px]="size()"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 112"
        [attr.width]="size()"
        [attr.height]="(size() * 112) / 200"
        class="block overflow-visible"
      >
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="var(--fast-chart-grid)"
          stroke-width="16"
          stroke-linecap="round"
        />
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          [attr.stroke]="strokeColor()"
          stroke-width="16"
          stroke-linecap="round"
          pathLength="100"
          [attr.stroke-dasharray]="fraction() * 100 + ' 100'"
          [style.display]="fraction() === 0 ? 'none' : null"
          class="transition-[stroke-dasharray,stroke] duration-400 ease-standard motion-reduce:transition-none"
        />
      </svg>
      <div
        aria-hidden="true"
        [attr.dir]="theme.direction()"
        [attr.class]="cn('absolute inset-x-0 flex flex-col items-center', showRange() ? 'bottom-5' : 'bottom-0')"
      >
        <span class="text-h3 leading-[1.1] font-semibold text-fg tabular-nums">{{ formattedValue() }}</span>
        @if (label()) {
          <span class="text-caption text-fg-secondary">{{ label() }}</span>
        }
      </div>
      @if (showRange()) {
        <div
          aria-hidden="true"
          class="mt-1 flex w-full justify-between px-0.5 text-caption text-fg-secondary tabular-nums"
        >
          <span [attr.dir]="theme.direction()">{{ formatNum(safeMin()) }}</span>
          <span [attr.dir]="theme.direction()">{{ formatNum(safeMax()) }}</span>
        </div>
      }
    </div>
  `,
})
export class FastGaugeChartComponent {
  protected readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;

  readonly value = input.required<number>();
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly label = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly displayValue = input<string | undefined>(undefined);
  readonly formatValue = input<((value: number) => string) | undefined>(undefined);
  readonly bands = input<readonly GaugeBand[]>([]);
  readonly color = input<string | undefined>(undefined);
  readonly showRange = input(false, { transform: booleanAttribute });
  readonly size = input<number>(200);
  readonly className = input<string>("");

  protected readonly safeMin = computed(() => (Number.isFinite(this.min()) ? this.min() : 0));
  protected readonly safeMax = computed(() => (Number.isFinite(this.max()) ? this.max() : 100));
  protected readonly clamped = computed(() => clampGaugeValue(this.value(), this.safeMin(), this.safeMax()));
  protected readonly fraction = computed(() => gaugeFraction(this.value(), this.safeMin(), this.safeMax()));
  protected readonly strokeColor = computed(
    () =>
      (this.bands().length > 0 ? gaugeBandColor(this.clamped(), this.bands()) : undefined) ??
      this.color() ??
      "var(--fast-chart-1)",
  );

  protected formatNum(n: number): string {
    const fn = this.formatValue();
    return fn ? fn(n) : String(n);
  }

  protected readonly formattedValue = computed(
    () => this.displayValue() ?? this.formatNum(Number.isFinite(this.value()) ? this.value() : this.clamped()),
  );
}

/** Compact inline SVG trend sparkline (`variant="line" | "area"`, or compat `[fill]="true"`). */
@Component({
  selector: "fast-sparkline",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <svg
      role="img"
      [attr.aria-label]="ariaLabel() ?? 'Trend sparkline'"
      [attr.width]="width()"
      [attr.height]="height()"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      [attr.class]="cn('inline-block shrink-0 overflow-visible', className())"
    >
      @if (showArea() && areaPath()) {
        <path [attr.d]="areaPath()" [attr.fill]="color()" fill-opacity="0.18" stroke="none" />
      }
      @if (linePath()) {
        <path
          [attr.d]="linePath()"
          fill="none"
          [attr.stroke]="color()"
          stroke-width="2"
          vector-effect="non-scaling-stroke"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      }
    </svg>
  `,
})
export class FastSparklineComponent {
  protected readonly cn = cn;

  readonly values = input.required<readonly number[]>();
  readonly width = input<number>(96);
  readonly height = input<number>(32);
  readonly color = input<string>("var(--fast-chart-1)");
  readonly variant = input<"line" | "area" | undefined>(undefined);
  readonly fill = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly showArea = computed(() =>
    this.variant() !== undefined ? this.variant() === "area" : this.fill(),
  );
  protected readonly linePath = computed(() => sparklinePath(this.values()));
  protected readonly areaPath = computed(() => sparklineAreaPath(this.values()));
}
