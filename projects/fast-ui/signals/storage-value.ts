export const STORAGE_SYNC_EVENT = "fast-ui:storage";

export const serializeStorageValue = (value: unknown): string => JSON.stringify(value);

export const deserializeStorageValue = <T>(raw: string | null, fallback: T): T => {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};
