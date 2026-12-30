import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import { encode } from "uqr";
import { cn } from "@primecoderin/fast-ui-angular/core";
import { qrPath } from "./qr-path";

/**
 * Crisp SVG QR code rendered via `uqr` with scanner-safe default black-on-white contrast (never inverted in dark mode),
 * explicit single quiet zone (`border: 0`), safe empty-string guard, and `try/catch` overflow protection.
 */
@Component({
  selector: "fast-qr-code",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (encoded(); as qr) {
      <svg
        role="img"
        [attr.aria-label]="ariaLabel() ?? value()"
        [attr.width]="size()"
        [attr.height]="size()"
        [attr.viewBox]="'0 0 ' + qr.viewBox + ' ' + qr.viewBox"
        shape-rendering="crispEdges"
        [attr.class]="cn('inline-block', className())"
      >
        <rect x="0" y="0" [attr.width]="qr.viewBox" [attr.height]="qr.viewBox" [attr.fill]="background()" />
        <path [attr.d]="qr.path" [attr.fill]="foreground()" />
      </svg>
    }
  `,
})
export class FastQrCodeComponent {
  protected readonly cn = cn;

  readonly value = input.required<string>();
  readonly size = input<number>(160);
  readonly margin = input<number>(4);
  readonly ecc = input<"L" | "M" | "Q" | "H">("M");
  readonly foreground = input<string>("#000000");
  readonly background = input<string>("#ffffff");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly encoded = computed<{ viewBox: number; path: string } | null>(() => {
    const text = this.value();
    if (!text) return null;
    try {
      const result = encode(text, { ecc: this.ecc(), border: 0 });
      const rawMargin = this.margin();
      const qz = Number.isFinite(rawMargin) ? Math.max(0, Math.floor(rawMargin)) : 4;
      return {
        viewBox: result.data.length + qz * 2,
        path: qrPath(result.data, qz),
      };
    } catch {
      return null;
    }
  });
}
