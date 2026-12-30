import { computed, effect, inject, signal, type Signal } from "@angular/core";
import {
  FormResetEvent,
  NgControl,
  ValueChangeEvent,
  type AbstractControl,
  type ControlEvent,
  type ControlValueAccessor,
} from "@angular/forms";
import { FastIdService, toErrorText } from "@primecoderin/fast-ui-angular/core";

export interface BoundFormControl<T> {
  readonly value: Signal<T>;
  readonly invalid: Signal<boolean>;
  readonly disabled: Signal<boolean>;
  readonly touched: Signal<boolean>;
  readonly dirty: Signal<boolean>;
  readonly errorMessage: Signal<string | undefined>;
  readonly labelId: string;
  readonly hintId: string;
  readonly errorId: string;
  readonly successId: string;
  readonly write: (next: T) => void;
  readonly touch: () => void;
}

/**
 * Computes an `aria-describedby` attribute string joining active error, success, and hint element IDs.
 */
export const buildDescribedBy = (
  errorId: string,
  hasError: boolean,
  hintId: string,
  hasHint: boolean,
  successId?: string,
  hasSuccess?: boolean,
): string | undefined => {
  const ids: string[] = [];
  if (hasError) ids.push(errorId);
  if (!hasError && hasSuccess && successId) ids.push(successId);
  if (hasHint) ids.push(hintId);
  return ids.length > 0 ? ids.join(" ") : undefined;
};

/**
 * Bridges BOTH explicit `[control]="formControl"` AND Angular `ControlValueAccessor` directives
 * (`formControlName`, `[formControl]`, `[(ngModel)]`) to signal-based `FastForm*Field` components,
 * syncing value, disabled, touched, dirty, and validation error text cleanly in zoneless apps.
 */
export const bindFormControl = <T>(
  controlInput: Signal<AbstractControl<T> | null | undefined>,
  fallback: T | (() => T),
  formatErrorInput: Signal<((message: string) => string) | undefined>,
  explicitErrorInput: Signal<string | undefined>,
  explicitDisabledInput: Signal<boolean>,
): BoundFormControl<T> => {
  const ngControl = inject(NgControl, { self: true, optional: true });
  const ids = inject(FastIdService);
  const uid = ids.next("fast-ff");
  const labelId = `${uid}-label`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const successId = `${uid}-success`;

  const resolveFallback = (): T => (typeof fallback === "function" ? (fallback as () => T)() : fallback);

  const hasValue = signal(false);
  const innerValue = signal<T>(undefined as T);
  const value = computed<T>(() => (hasValue() ? innerValue() : resolveFallback()));
  const setInnerValue = (next: T): void => {
    innerValue.set(next);
    hasValue.set(true);
  };
  const ctrlInvalid = signal<boolean>(false);
  const ctrlDisabled = signal<boolean>(false);
  const ctrlTouched = signal<boolean>(false);
  const ctrlDirty = signal<boolean>(false);
  const ctrlError = signal<string | undefined>(undefined);
  const cvaDisabled = signal<boolean>(false);
  const ngControlVersion = signal<number>(0);

  let cvaOnChange: ((val: T) => void) | null = null;
  let cvaOnTouched: (() => void) | null = null;
  let viewDirty = false;

  if (ngControl) {
    const accessor: ControlValueAccessor = {
      writeValue: (raw: unknown) => {
        viewDirty = false;
        setInnerValue(raw === null || raw === undefined ? resolveFallback() : (raw as T));
        ngControlVersion.update((v) => v + 1);
      },
      registerOnChange: (fn: (val: T) => void) => {
        cvaOnChange = fn;
        ngControlVersion.update((v) => v + 1);
      },
      registerOnTouched: (fn: () => void) => {
        cvaOnTouched = fn;
      },
      setDisabledState: (isDisabled: boolean) => {
        cvaDisabled.set(isDisabled);
        ngControlVersion.update((v) => v + 1);
      },
    };
    ngControl.valueAccessor = accessor;
  }

  const activeControl = computed<AbstractControl | null>(() => {
    // Re-read version so directive-attached NgControl.control is picked up as soon as FormControlName initializes.
    ngControlVersion();
    return controlInput() ?? ngControl?.control ?? null;
  });

  effect((onCleanup) => {
    const ctrl = activeControl();
    if (!ctrl) {
      ctrlInvalid.set(false);
      ctrlDisabled.set(false);
      ctrlTouched.set(false);
      ctrlDirty.set(false);
      ctrlError.set(undefined);
      return;
    }

    const syncStatus = (): void => {
      ctrlDisabled.set(ctrl.disabled);
      ctrlTouched.set(ctrl.touched);
      ctrlDirty.set(ctrl.dirty);
      const showError = ctrl.invalid && (ctrl.touched || ctrl.dirty);
      ctrlInvalid.set(showError);
      if (showError && ctrl.errors) {
        const firstKey = Object.keys(ctrl.errors)[0];
        const firstVal = firstKey ? ctrl.errors[firstKey] : undefined;
        ctrlError.set(typeof firstVal === "string" ? firstVal : firstKey);
      } else {
        ctrlError.set(undefined);
      }
    };

    const syncValue = (): void => {
      viewDirty = false;
      const raw = ctrl.value;
      setInnerValue(raw === null || raw === undefined ? resolveFallback() : (raw as T));
    };

    if (!viewDirty) syncValue();
    syncStatus();

    const sub = ctrl.events.subscribe((event: ControlEvent<unknown>) => {
      // Only overwrite local view value on explicit ValueChange/Reset events so `updateOn: 'blur'` and
      // `updateOn: 'submit'` never wipe uncommitted user edits on touch/status events.
      if (event instanceof ValueChangeEvent || event instanceof FormResetEvent) {
        syncValue();
      }
      syncStatus();
    });
    onCleanup(() => sub.unsubscribe());
  });

  const disabled = computed(() => explicitDisabledInput() || ctrlDisabled() || cvaDisabled());
  const invalid = computed(() => ctrlInvalid() || Boolean(explicitErrorInput()));
  const errorMessage = computed(() => toErrorText(explicitErrorInput() ?? ctrlError(), formatErrorInput()));

  const write = (next: T): void => {
    viewDirty = true;
    setInnerValue(next);
    if (cvaOnChange) {
      cvaOnChange(next);
    } else {
      const ctrl = activeControl();
      if (ctrl && !Object.is(ctrl.value, next)) {
        ctrl.setValue(next);
        ctrl.markAsDirty();
      }
    }
  };

  const touch = (): void => {
    if (cvaOnTouched) {
      cvaOnTouched();
    } else {
      activeControl()?.markAsTouched();
    }
  };

  return {
    value,
    invalid,
    disabled,
    touched: ctrlTouched.asReadonly(),
    dirty: ctrlDirty.asReadonly(),
    errorMessage,
    labelId,
    hintId,
    errorId,
    successId,
    write,
    touch,
  };
};
