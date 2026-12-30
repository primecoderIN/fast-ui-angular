import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from "@angular/core";
import {
  FormResetEvent,
  NgControl,
  ValueChangeEvent,
  type AbstractControl,
  type ControlEvent,
  type ControlValueAccessor,
} from "@angular/forms";
import {
  FastFieldFrameComponent,
  FastIdService,
  toErrorText,
  type FieldOrientation,
  type FieldSize,
} from "@primecoderin/fast-ui-angular/core";
import {
  ENGLISH_EDITOR_LABELS,
  FastRichTextEditorComponent,
  type RichTextEditorLabels,
} from "@primecoderin/fast-ui-angular/editor";

/**
 * TipTap rich text editor bound to Angular Reactive Forms via BOTH explicit `[control]`
 * AND `ControlValueAccessor` (`formControlName`, `[formControl]`, `[(ngModel)]`) with live error & blur sync.
 */
@Component({
  selector: "fast-form-rich-text-field",
  imports: [FastFieldFrameComponent, FastRichTextEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [triggerLabel]="true"
      [labelId]="labelId"
      [hintId]="hintId"
      [errorId]="errorId"
      [successId]="successId"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [errorMessage]="resolvedError()"
      [invalid]="isInvalid()"
      [required]="required()"
      [disabled]="isDisabled()"
      [touched]="isTouched()"
      [dirty]="isDirty()"
      [size]="size()"
      [orientation]="orientation()"
      [className]="className()"
    >
      <fast-rich-text-editor
        [value]="currentValue()"
        [disabled]="isDisabled()"
        [readonly]="readonly()"
        [invalid]="isInvalid()"
        [required]="required()"
        [minHeight]="minHeight()"
        [labels]="labels()"
        [aria-label]="label() ? undefined : 'Rich text'"
        [aria-labelledby]="label() ? labelId : undefined"
        [aria-describedby]="describedBy()"
        (valueChange)="onEditorChange($event)"
        (blurred)="onEditorBlur()"
      />
    </fast-field-frame>
  `,
})
export class FastFormRichTextFieldComponent implements ControlValueAccessor {
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly ids = inject(FastIdService);
  private readonly uid = this.ids.next("fast-frte");
  protected readonly labelId = `${this.uid}-label`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly errorId = `${this.uid}-error`;
  protected readonly successId = `${this.uid}-success`;

  readonly control = input<AbstractControl<string | null> | null | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((message: string) => string) | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly minHeight = input<number>(160);
  readonly labels = input<RichTextEditorLabels>(ENGLISH_EDITOR_LABELS);
  readonly className = input<string>("");

  protected readonly currentValue = signal<string>("");
  private readonly cvaDisabled = signal<boolean>(false);
  private readonly controlDisabled = signal<boolean>(false);
  private readonly controlInvalid = signal<boolean>(false);
  private readonly controlTouched = signal<boolean>(false);
  private readonly controlDirty = signal<boolean>(false);
  private readonly controlError = signal<string | undefined>(undefined);
  private readonly ngControlVersion = signal<number>(0);

  private onChange: ((val: string) => void) | null = null;
  private onTouched: (() => void) | null = null;
  private viewDirty = false;

  protected readonly isDisabled = computed(() => this.disabled() || this.controlDisabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.controlInvalid() || Boolean(this.errorMessage()));
  protected readonly isTouched = this.controlTouched.asReadonly();
  protected readonly isDirty = this.controlDirty.asReadonly();
  protected readonly resolvedError = computed(() =>
    toErrorText(this.errorMessage() ?? this.controlError(), this.formatError()),
  );

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    else if (this.successMessage()) ids.push(this.successId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : undefined;
  });

  private readonly activeControl = computed<AbstractControl | null>(() => {
    this.ngControlVersion();
    return this.control() ?? this.ngControl?.control ?? null;
  });

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    effect((onCleanup) => {
      const ctrl = this.activeControl();
      if (!ctrl) {
        this.controlInvalid.set(false);
        this.controlDisabled.set(false);
        this.controlTouched.set(false);
        this.controlDirty.set(false);
        this.controlError.set(undefined);
        return;
      }
      const syncStatus = () => {
        this.controlDisabled.set(ctrl.disabled);
        this.controlTouched.set(ctrl.touched);
        this.controlDirty.set(ctrl.dirty);
        const showErr = ctrl.invalid && (ctrl.touched || ctrl.dirty);
        this.controlInvalid.set(showErr);
        const firstKey = ctrl.errors ? Object.keys(ctrl.errors)[0] : undefined;
        const firstVal = firstKey ? ctrl.errors?.[firstKey] : undefined;
        this.controlError.set(showErr ? (typeof firstVal === "string" ? firstVal : firstKey) : undefined);
      };
      const syncValue = () => {
        this.viewDirty = false;
        this.currentValue.set((ctrl.value as string | null | undefined) ?? "");
      };
      if (!this.viewDirty) syncValue();
      syncStatus();
      const sub = ctrl.events.subscribe((event: ControlEvent<unknown>) => {
        if (event instanceof ValueChangeEvent || event instanceof FormResetEvent) {
          syncValue();
        }
        syncStatus();
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  writeValue(val: string | null): void {
    this.viewDirty = false;
    this.currentValue.set(val ?? "");
    this.ngControlVersion.update((v) => v + 1);
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
    this.ngControlVersion.update((v) => v + 1);
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
    this.ngControlVersion.update((v) => v + 1);
  }

  protected onEditorChange(next: string): void {
    this.viewDirty = true;
    this.currentValue.set(next);
    if (this.onChange) {
      this.onChange(next);
    } else {
      const ctrl = this.activeControl();
      if (ctrl && ctrl.value !== next) {
        ctrl.setValue(next);
        ctrl.markAsDirty();
      }
    }
  }

  protected onEditorBlur(): void {
    if (this.onTouched) {
      this.onTouched();
    } else {
      this.activeControl()?.markAsTouched();
    }
  }
}
