import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { cn } from "../utils/cn";
import { FAST_ICON_REGISTRY } from "./icon-registry";
import type { FastIconName, FastIconNode } from "./icons";

/**
 * Renders any Lucide `IconNode` (imported directly from `lucide`) or a named `FAST_ICONS` entry
 * as an accessible `<svg class="lucide">` sized via `1em` and `1.5px` strokes.
 */
@Component({
  selector: "fast-icon",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "inline-flex shrink-0 items-center justify-center" },
  template: `
    @if (nodes().length > 0) {
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        [attr.stroke-width]="strokeWidth()"
        [attr.aria-hidden]="ariaLabel() ? null : 'true'"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.role]="ariaLabel() ? 'img' : null"
        [attr.class]="svgClass()"
      >
        @for (node of nodes(); track $index) {
          @switch (node[0]) {
            @case ("path") {
              <svg:path [attr.d]="node[1]['d']" [attr.fill]="node[1]['fill'] ?? null" />
            }
            @case ("circle") {
              <svg:circle
                [attr.cx]="node[1]['cx']"
                [attr.cy]="node[1]['cy']"
                [attr.r]="node[1]['r']"
                [attr.fill]="node[1]['fill'] ?? null"
              />
            }
            @case ("rect") {
              <svg:rect
                [attr.x]="node[1]['x']"
                [attr.y]="node[1]['y']"
                [attr.width]="node[1]['width']"
                [attr.height]="node[1]['height']"
                [attr.rx]="node[1]['rx']"
                [attr.ry]="node[1]['ry']"
                [attr.fill]="node[1]['fill'] ?? null"
              />
            }
            @case ("line") {
              <svg:line
                [attr.x1]="node[1]['x1']"
                [attr.y1]="node[1]['y1']"
                [attr.x2]="node[1]['x2']"
                [attr.y2]="node[1]['y2']"
              />
            }
            @case ("polyline") {
              <svg:polyline [attr.points]="node[1]['points']" [attr.fill]="node[1]['fill'] ?? null" />
            }
            @case ("polygon") {
              <svg:polygon [attr.points]="node[1]['points']" [attr.fill]="node[1]['fill'] ?? null" />
            }
            @case ("ellipse") {
              <svg:ellipse
                [attr.cx]="node[1]['cx']"
                [attr.cy]="node[1]['cy']"
                [attr.rx]="node[1]['rx']"
                [attr.ry]="node[1]['ry']"
                [attr.fill]="node[1]['fill'] ?? null"
              />
            }
          }
        }
      </svg>
    }
  `,
})
export class FastIconComponent {
  private readonly registries = inject(FAST_ICON_REGISTRY, { optional: true });

  /** A Lucide `IconNode` or a registered icon name (via `provideFastUiIcons(FAST_ICONS)`). */
  readonly icon = input<FastIconNode | FastIconName | (string & {}) | null | undefined>(null);
  /** Optional accessible label; when omitted, the SVG is marked `aria-hidden="true"`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  /** Stroke width; defaults to 1.5 matching the design foundation. */
  readonly strokeWidth = input<number>(1.5);
  /** Extra classes merged onto the `<svg>` element. */
  readonly className = input<string>("");

  protected readonly nodes = computed<readonly [string, Record<string, string | number>][]>(() => {
    const value = this.icon();
    if (!value) return [];
    if (typeof value !== "string") return value as readonly [string, Record<string, string | number>][];
    const list = this.registries;
    if (list) {
      for (let i = list.length - 1; i >= 0; i--) {
        const hit = list[i]?.[value];
        if (hit) return hit as readonly [string, Record<string, string | number>][];
      }
    }
    return [];
  });

  protected readonly svgClass = computed(() => cn("lucide", this.className()));
}
