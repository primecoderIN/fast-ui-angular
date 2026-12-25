export const toErrorText = (
  message: string | undefined,
  formatError?: (message: string) => string,
): string | undefined => (message === undefined || message === "" ? undefined : (formatError?.(message) ?? message));
