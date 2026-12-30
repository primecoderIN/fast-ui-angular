import { ChangeDetectionStrategy, Component, computed, input, model, booleanAttribute } from "@angular/core";
import { ɵIconCheck as Check, ɵIconMinus as Minus } from "../../icons/lucide-nodes";
import { FastIconComponent } from "../../icons/icon.component";
import { cn } from "../../utils/cn";

/**
 * Checkbox square supporting checked, unchecked, indeterminate, invalid, disabled, and standalone interactive
 * (`role="checkbox"`) or decorative visual usage.
 */
@Component({
  selector: "fast-checkbox-box",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (isInteractive()) {
      <button
        type="button"
        role="checkbox"
        [disabled]="disabled()"
        [attr.aria-checked]="indeterminate() ? 'mixed' : checked()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.data-checked]="checked() ? '' : null"
        [attr.data-indeterminate]="indeterminate() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.class]="boxClass()"
        (click)="onClick($event)"
      >
        @if (indeterminate()) {
          <fast-icon [icon]="minusIcon" [strokeWidth]="2.5" [className]="iconSize()" />
        } @else if (checked()) {
          <fast-icon [icon]="checkIcon" [strokeWidth]="2.5" [className]="iconSize()" />
        }
      </button>
    } @else {
      <span
        aria-hidden="true"
        [attr.data-checked]="checked() ? '' : null"
        [attr.data-indeterminate]="indeterminate() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.class]="boxClass()"
      >
        @if (indeterminate()) {
          <fast-icon [icon]="minusIcon" [strokeWidth]="2.5" [className]="iconSize()" />
        } @else if (checked()) {
          <fast-icon [icon]="checkIcon" [strokeWidth]="2.5" [className]="iconSize()" />
        }
      </span>
    }
  `,
})
export class FastCheckboxBoxComponent {
  protected readonly checkIcon = Check;
  protected readonly minusIcon = Minus;

  readonly checked = model<boolean>(false);
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly size = input<"medium" | "large">("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly stopClickPropagation = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly className = input<string>("");

  protected readonly isInteractive = computed(
    () => this.interactive() || this.ariaLabel() !== undefined || this.ariaLabelledBy() !== undefined,
  );

  protected readonly iconSize = computed(() => (this.size() === "large" ? "size-3.5" : "size-3"));

  protected readonly boxClass = computed(() =>
    cn(
      "inline-flex shrink-0 items-center justify-center rounded-check border border-line-strong bg-surface text-on-primary transition-[background-color,border-color,box-shadow] duration-150 ease-standard",
      this.size() === "large" ? "size-5" : "size-4.25",
      "not-data-disabled:hover:border-primary",
      "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none",
      "data-checked:border-primary data-checked:bg-primary",
      "data-indeterminate:border-primary data-indeterminate:bg-primary",
      "data-invalid:border-error-solid",
      "data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-subtle data-disabled:text-fg-disabled",
      this.className(),
    ),
  );

  protected onClick(event: MouseEvent): void {
    if (this.stopClickPropagation()) event.stopPropagation();
    if (!this.disabled()) this.checked.set(!this.checked());
  }
}
