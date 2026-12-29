/** Structural subset of Angular 22 Signal Forms `ValidationError` (keeps `@angular/forms` optional). */
export interface SignalFormValidationError {
  readonly kind?: string | undefined;
  readonly message?: string | undefined;
}

/** Structural subset of Angular 22 Signal Forms `DisabledReason` (keeps `@angular/forms` optional). */
export interface SignalFormDisabledReason {
  readonly message?: string | undefined;
}

/** Extracts the first non-empty message (or error `kind` fallback) from Angular Signal Forms `errors()`. */
export const firstSignalFormError = (
  errors: readonly SignalFormValidationError[] | null | undefined,
): string | undefined => {
  if (!errors || errors.length === 0) return undefined;
  for (const err of errors) {
    if (err.message) return err.message;
  }
  return errors[0]?.kind;
};

export const toErrorText = (
  message: string | undefined,
  formatError?: (message: string) => string,
): string | undefined => (message === undefined || message === "" ? undefined : (formatError?.(message) ?? message));
