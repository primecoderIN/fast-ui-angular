import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";
import { ɵIconCircleAlert as CircleAlert } from "../../icons/lucide-nodes";
import { FastIconComponent } from "../../icons/icon.component";
import { cn } from "../../utils/cn";

/** Inline validation or section error message with icon, optional Retry button, and `role="alert"`. */
@Component({
  selector: "fast-inline-error",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (message()) {
      <div data-slot="error" [attr.id]="id() ?? null" role="alert" [attr.class]="errorClass()">
        <fast-icon [icon]="alertIcon" className="mt-0.5 size-3.5 shrink-0 text-error-solid" />
        <span class="min-w-0">{{ message() }}</span>
        @if (retryLabel()) {
          <button
            type="button"
            (click)="retry.emit()"
            class="ms-1 cursor-pointer rounded-sm font-semibold text-primary-text underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            {{ retryLabel() }}
          </button>
        }
      </div>
    }
  `,
})
export class FastInlineErrorComponent {
  protected readonly alertIcon = CircleAlert;

  readonly message = input<string | undefined>(undefined);
  readonly retryLabel = input<string | undefined>(undefined);
  readonly id = input<string | undefined>(undefined);
  readonly className = input<string>("");

  readonly retry = output<void>();

  protected readonly errorClass = computed(() =>
    cn("mt-1 flex flex-wrap items-start gap-1 text-caption font-normal text-error-text", this.className()),
  );
}
