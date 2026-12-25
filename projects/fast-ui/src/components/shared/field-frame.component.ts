import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import { CircleCheck } from "lucide";
import { FastIconComponent } from "../../icons/icon.component";
import { cn } from "../../utils/cn";
import { fieldLabel, fieldRoot } from "../../utils/field-styles";
import type { FieldOrientation, FieldSize } from "../../utils/field-types";
import { FastInlineErrorComponent } from "./inline-error.component";

/**
 * Shared field shell providing vertical/horizontal label alignment, visually hidden label mode,
 * non-native trigger labels, required indicator, hint text, success confirmation, and accessible error display.
 */
@Component({
  selector: "fast-field-frame",
  imports: [FastIconComponent, FastInlineErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.class]="rootClass()"
      [attr.data-orientation]="orientation()"
      [attr.data-size]="size()"
      [attr.data-invalid]="hasError() ? '' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      [attr.data-touched]="touched() ? '' : null"
      [attr.data-dirty]="dirty() ? '' : null"
    >
      @if (label()) {
        @if (triggerLabel()) {
          <div [attr.id]="labelId() ?? null" [attr.data-invalid]="hasError() ? '' : null" [attr.class]="labelClass()">
            {{ label() }}
            @if (required()) {
              <span aria-hidden="true" class="ms-0.5 text-error-text">*</span>
            }
          </div>
        } @else {
          <label
            [attr.for]="controlId() ?? null"
            [attr.id]="labelId() ?? null"
            [attr.data-invalid]="hasError() ? '' : null"
            [attr.class]="labelClass()"
          >
            {{ label() }}
            @if (required()) {
              <span aria-hidden="true" class="ms-0.5 text-error-text">*</span>
            }
          </label>
        }
      }
      <div class="min-w-0">
        <ng-content />
      </div>
      @if (errorMessage() || successMessage() || hint()) {
        <div [attr.class]="orientation() === 'horizontal' ? 'min-w-0 sm:col-start-2' : 'min-w-0'">
          @if (errorMessage()) {
            <fast-inline-error [id]="errorId()" [message]="errorMessage()" />
          }
          <div role="status">
            @if (!errorMessage() && successMessage()) {
              <p
                [attr.id]="successId() ?? null"
                class="mt-1 flex items-start gap-1 text-caption font-normal text-success-text"
              >
                <fast-icon [icon]="checkIcon" className="mt-0.5 size-3.5 shrink-0" />
                <span>{{ successMessage() }}</span>
              </p>
            }
          </div>
          @if (hint()) {
            <p [attr.id]="hintId() ?? null" class="mt-1 text-caption font-normal text-fg-secondary">{{ hint() }}</p>
          }
        </div>
      }
    </div>
  `,
})
export class FastFieldFrameComponent {
  protected readonly checkIcon = CircleCheck;

  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
  readonly triggerLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly invalid = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly touched = input<boolean>(false);
  readonly dirty = input<boolean>(false);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly controlId = input<string | undefined>(undefined);
  readonly labelId = input<string | undefined>(undefined);
  readonly hintId = input<string | undefined>(undefined);
  readonly errorId = input<string | undefined>(undefined);
  readonly successId = input<string | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly hasError = computed(() => this.invalid() || Boolean(this.errorMessage()));
  protected readonly rootClass = computed(() => cn(fieldRoot({ orientation: this.orientation() }), this.className()));
  protected readonly labelClass = computed(() =>
    cn(fieldLabel({ orientation: this.orientation(), size: this.size() }), this.hideLabel() && "sr-only"),
  );
}
